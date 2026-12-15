
class VoiceInput {

    constructor() {

        this.recognition = null;
        this.voiceTarget = null;
        this.voiceBase = "";
        this.voiceFinal = "";
        this.voiceUndo = new Map();
    }

    voiceStatus(message) {

        const element = document.getElementById("voiceStatus");

        if (element) {
            element.textContent = message;
        }
    }

    openVoice(id) {

        app.voice.stopVoice();

        app.voice.voiceTarget = id;

        const SpeechRecognition =
            window.SpeechRecognition ||
            window.webkitSpeechRecognition;

        document.getElementById("voiceStart").disabled =
            !SpeechRecognition;

        app.voice.voiceStatus(

            SpeechRecognition

                ? "Select Start Speaking and allow microphone access."

                : "Voice input is unavailable in this browser."

        );

        document.getElementById("voiceDialog").showModal();
    }

    startVoice() {

        const field = document.getElementById(
            app.voice.voiceTarget
        );

        const SpeechRecognition =
            window.SpeechRecognition ||
            window.webkitSpeechRecognition;

        if (!field || !SpeechRecognition) {
            return;
        }

        app.voice.stopVoice();

        app.voice.voiceBase = field.value;
        app.voice.voiceFinal = "";

        app.voice.voiceUndo.set(
            app.voice.voiceTarget,
            app.voice.voiceBase
        );

        const current = new SpeechRecognition();

        app.voice.recognition = current;

        current.lang = "en-US";
        current.continuous = true;
        current.interimResults = true;

        current.onstart = () => {

            document.getElementById("voiceStart").disabled = true;

            document.getElementById("voiceStop").disabled = false;

            app.voice.voiceStatus("Listening...");
        };

        current.onresult = event => {

            let interim = "";

            for (
                let index = event.resultIndex;
                index < event.results.length;
                index++
            ) {

                if (event.results[index].isFinal) {

                    app.voice.voiceFinal +=
                        event.results[index][0].transcript + " ";

                } else {

                    interim +=
                        event.results[index][0].transcript;
                }
            }

            field.value = [

                app.voice.voiceBase.trim(),

                app.voice.voiceFinal.trim()

            ].filter(Boolean).join(" ");

            field.dispatchEvent(
                new Event("input", {
                    bubbles: true
                })
            );

            app.voice.voiceStatus(

                interim

                    ? "Hearing: " + interim

                    : "Text added. Continue speaking or stop."

            );
        };

        current.onerror = event => {

            const errors = {

                "not-allowed":
                    "Microphone permission was not granted.",

                "audio-capture":
                    "No working microphone was found.",

                "network":
                    "Unable to connect to the speech service.",

                "no-speech":
                    "No speech was detected.",

                "aborted":
                    "Listening stopped."

            };

            app.voice.voiceStatus(

                errors[event.error] ||

                "Voice input stopped. Please try again."

            );

            current.failed = true;
        };

        current.onend = () => {

            if (app.voice.recognition === current) {
                app.voice.recognition = null;
            }

            document.getElementById("voiceStart").disabled = false;

            document.getElementById("voiceStop").disabled = true;

            if (!current.failed) {

                app.voice.voiceStatus(
                    "Listening stopped. Review your text."
                );
            }
        };

        try {

            current.start();

        } catch {

            app.voice.recognition = null;

            app.voice.voiceStatus(
                "Voice input could not start."
            );
        }
    }

    stopVoice() {

        if (app.voice.recognition) {

            const current = app.voice.recognition;

            app.voice.recognition = null;

            current.stop();
        }

        const stopButton =
            document.getElementById("voiceStop");

        const startButton =
            document.getElementById("voiceStart");

        if (stopButton) {
            stopButton.disabled = true;
        }

        if (startButton) {

            startButton.disabled = !(

                window.SpeechRecognition ||

                window.webkitSpeechRecognition

            );
        }
    }

    undoVoice(id) {

        app.voice.stopVoice();

        const field = document.getElementById(id);

        if (field && app.voice.voiceUndo.has(id)) {

            field.value = app.voice.voiceUndo.get(id);

            field.dispatchEvent(

                new Event("input", {
                    bubbles: true
                })

            );

            app.voice.voiceUndo.delete(id);

            app.toast("Previous text restored.");

        } else {

            app.toast("There is no dictation to undo.");
        }
    }
}
