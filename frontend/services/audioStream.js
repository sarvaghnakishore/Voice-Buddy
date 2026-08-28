export class AudioStreamClient {
    constructor(onTranscription) {
        this.socket = null;
        this.onTranscription = onTranscription;
        this.mediaRecorder = null;
    }

    connect() {
        this.socket = new WebSocket('ws://localhost:8000/api/v1/audio/ws/transcribe');

        this.socket.onopen = () => {
            console.log('Connected to Audio Stream');
        };

        this.socket.onmessage = (event) => {
            this.onTranscription(event.data);
        };

        this.socket.onclose = () => {
            console.log('Audio Stream Disconnected');
        };
    }

    async startRecording() {
        if (!this.socket || this.socket.readyState !== WebSocket.OPEN) {
            this.connect();
        }

        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        this.mediaRecorder = new MediaRecorder(stream, { mimeType: 'audio/webm' });

        this.mediaRecorder.ondataavailable = (event) => {
            if (event.data.size > 0 && this.socket.readyState === WebSocket.OPEN) {
                this.socket.send(event.data);
            }
        };

        this.mediaRecorder.start(250); // Send chunk every 250ms
    }

    stopRecording() {
        if (this.mediaRecorder) {
            this.mediaRecorder.stop();
        }
        if (this.socket) {
            this.socket.close();
        }
    }
}
