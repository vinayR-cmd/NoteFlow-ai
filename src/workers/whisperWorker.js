import { pipeline, env } from '@huggingface/transformers';

env.allowLocalModels = false;
env.backends.onnx.wasm.numThreads = 4;

class WhisperWorker {
    static instance = null;
    
    static async getInstance(progress_callback) {
        if (this.instance === null) {
            this.instance = pipeline(
                'automatic-speech-recognition', 
                'Xenova/whisper-tiny.en', 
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
        return this.instance;
    }
}

self.addEventListener('message', async (event) => {
    const { type, payload } = event.data;

    if (type === 'INIT') {
        try {
            self.postMessage({ status: 'loading', progress: 0 });
            await WhisperWorker.getInstance((info) => {
                self.postMessage({ status: 'progress', data: info });
            });
            self.postMessage({ status: 'ready' });
        } catch (error) {
            console.error('Whisper initialization failed:', error);
            self.postMessage({ status: 'error', error: error.message });
        }
    } else if (type === 'TRANSCRIBE') {
        try {
            const { audioData } = payload;
            const transcriber = await WhisperWorker.getInstance();
            
            const result = await transcriber(audioData);

            self.postMessage({ status: 'complete', text: result.text });
        } catch (error) {
            console.error('Transcription failed:', error);
            self.postMessage({ status: 'error', error: error.message });
        }
    }
});
