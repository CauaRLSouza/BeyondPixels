import { createContext, useContext, useEffect, useRef, useState } from "react";
import type { ReactNode, RefObject } from "react";

type CameraState = {
    videoRef: RefObject<HTMLVideoElement | null>;
    cameraReady: boolean;
    cameraError: string;
    retryCamera: () => void;
    releaseCamera: () => void;
    cameraReleased: boolean;
};

const CameraContext = createContext<CameraState | null>(null);

export function CameraProvider({ children }: { children: ReactNode }) {
    const videoRef = useRef<HTMLVideoElement>(null);
    const [cameraReady, setCameraReady] = useState(false);
    const [cameraError, setCameraError] = useState("");
    const [attempt, setAttempt] = useState(0);
    const [cameraReleased, setCameraReleased] = useState(false);

    useEffect(() => {
        let disposed = false;
        let stream: MediaStream | null = null;
        const video = videoRef.current;
        setCameraReady(false);
        setCameraError("");

        if (cameraReleased) return;

        async function start() {
            try {
                if (!video || !navigator.mediaDevices?.getUserMedia) throw new Error("Câmera indisponível");
                const acquired = await navigator.mediaDevices.getUserMedia({
                    audio: false,
                    video: {
                        width: { ideal: 1280 },
                        height: { ideal: 720 },
                        frameRate: { ideal: 30, max: 30 }
                    }
                });
                if (disposed) {
                    acquired.getTracks().forEach(track => track.stop());
                    return;
                }
                stream = acquired;
                video.srcObject = stream;
                await video.play();
                if (!disposed) setCameraReady(true);
            } catch (error) {
                if (!disposed) {
                    stream?.getTracks().forEach(track => track.stop());
                    if (video) video.srcObject = null;
                    console.error(error);
                    setCameraError("Confira a permissão da câmera e se outro aplicativo está utilizando a webcam.");
                }
            }
        }

        void start();

        return () => {
            disposed = true;
            stream?.getTracks().forEach(track => track.stop());
            if (video) video.srcObject = null;
        };
    }, [attempt, cameraReleased]);

    return (
        <CameraContext.Provider value={{ videoRef, cameraReady, cameraError, cameraReleased, releaseCamera: () => setCameraReleased(true), retryCamera: () => { setCameraReleased(false); setAttempt(value => value + 1); } }}>
            <video ref={videoRef} autoPlay playsInline muted aria-hidden="true" style={{ position: "fixed", width: 1, height: 1, opacity: 0, pointerEvents: "none", left: 0, top: 0 }} />
            {children}
        </CameraContext.Provider>
    );
}

export function useCamera() {
    const camera = useContext(CameraContext);
    if (!camera) throw new Error("CameraProvider ausente");
    return camera;
}
