import { pipeline, env, TextStreamer } from '@huggingface/transformers';

// Set environment configs
env.allowLocalModels = false;
// Use maximum available CPU cores to speed up WASM generation
env.backends.onnx.wasm.numThreads = navigator.hardwareConcurrency || 4;

class AIWorker {
    static instance = null;
    
    static getInstance(progress_callback) {
        if (this.instance === null) {
            this.instance = (async () => {
                // Forcing strictly WASM. WebGPU is inherently corrupting the attention matrix 
                // on the user's specific Windows graphics hardware (resulting in severe repetition loops).
                const device = 'wasm';
                
                try {
                    return await pipeline(
                        'text-generation', 
                        'HuggingFaceTB/SmolLM2-135M-Instruct', 
                        { 
                            device: device, 
                            dtype: 'q8',
                            progress_callback: (info) => {
                                if (info.status === 'progress') {
                                    progress_callback({ progress: info.progress });
                                } else if (info.status === 'ready' || info.status === 'done') {
                                    progress_callback({ progress: 100 });
                                }
                            }
                        }
                    );
                } catch (error) {
                    console.warn(`Failed to initialize models`, error);
                    return await pipeline(
                        'text-generation', 
                        'HuggingFaceTB/SmolLM2-135M-Instruct', 
                        { 
                            device: 'wasm', 
                            progress_callback: (info) => {
                                if (info.status === 'progress') {
                                    progress_callback({ progress: info.progress });
                                } else if (info.status === 'ready' || info.status === 'done') {
                                    progress_callback({ progress: 100 });
                                }
                            }
                        }
                    );
                }
            })();
        }
        return this.instance;
    }
}

self.addEventListener('message', async (event) => {
    const { type, payload } = event.data;

    if (type === 'INIT') {
        try {
            self.postMessage({ status: 'loading', progress: 0 });
            await AIWorker.getInstance((info) => {
                self.postMessage({ status: 'progress', data: info });
            });
            self.postMessage({ status: 'ready' });
        } catch (error) {
            console.error('AI initialization failed:', error);
            self.postMessage({ status: 'error', error: error.message });
        }
    } else if (type === 'GENERATE') {
        try {
            const { prompt: messages } = payload;
            const generator = await AIWorker.getInstance();
            
            // Setup streamer
            const streamer = new TextStreamer(generator.tokenizer, {
                skip_prompt: true,
                skip_special_tokens: true,
                callback_function: (text) => {
                    self.postMessage({ status: 'update', token: text });
                }
            });

            const text = generator.tokenizer.apply_chat_template(messages, { tokenize: false, add_generation_prompt: true });

            await generator(text, {
                max_new_tokens: 512,
                temperature: 0.1,
                top_p: 0.85,
                repetition_penalty: 1.1,
                do_sample: true,
                streamer: streamer
            });

            self.postMessage({ status: 'complete' });
        } catch (error) {
            console.error('Generation failed:', error);
            self.postMessage({ status: 'error', error: error.message });
        }
    }
});
