import { useCamera } from "../../core/CameraContext";
import { useNavigation } from "../../core/NavigationContext";
import "./Sonarix.css";

const modes = [
    { name: "Livre", description: "Toque e explore sem uma sequência obrigatória." },
    { name: "Assistido", description: "A música avança quando o gesto correto é reconhecido." },
    { name: "Guiado", description: "A música continua enquanto você acompanha os movimentos." }
];

export default function Sonarix() {
    const { cameraReleased, releaseCamera, retryCamera } = useCamera();
    const { nextPage } = useNavigation();

    return (
        <main className="sonarix-page">
            <header className="sonarix-heading">
                <span>BEYOND PIXELS / DEMONSTRAÇÃO PRÁTICA</span>
                <h1>SONAR<span>IX</span></h1>
                <p>Dos movimentos à música.</p>
            </header>
            <section className="sonarix-flow" aria-label="Movimento, reconhecimento e música">
                <div className="sonarix-step">
                    <svg viewBox="0 0 160 100" aria-hidden="true">
                        <g fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M65 90 L48 61 L38 48 Q34 40 42 38 L57 51 L57 19 Q57 10 65 10 Q72 10 72 19 V39 V10 Q72 3 79 3 Q86 3 86 11 V39 V15 Q86 8 93 8 Q100 8 100 16 V43 V26 Q100 19 107 19 Q114 19 114 27 V59 Q114 77 98 90 Z"/>
                            <path d="M22 27 Q10 50 23 73 M130 27 Q142 50 129 73" strokeDasharray="4 6"/>
                        </g>
                    </svg>
                    <strong>Movimento</strong><span>Captura pela câmera</span>
                </div>
                <span className="sonarix-arrow" aria-hidden="true">→</span>
                <div className="sonarix-step">
                    <svg viewBox="0 0 160 100" aria-hidden="true">
                        <g fill="none" stroke="currentColor" strokeWidth="1.5">
                            <rect x="25" y="5" width="110" height="90" rx="8" strokeDasharray="5 5"/>
                            {[[42,42],[62,15],[80,9],[99,18],[117,36]].map(([x,y],i)=><g key={i}><path d={`M80 86 L${x} 58 L${x} ${y}`}/><circle cx={x} cy={y} r="4" fill="currentColor"/><circle cx={x} cy="58" r="3" fill="currentColor"/></g>)}
                            <circle cx="80" cy="86" r="4" fill="currentColor"/>
                        </g>
                    </svg>
                    <strong>Reconhecimento</strong><span>Interpretação dos gestos</span>
                </div>
                <span className="sonarix-arrow" aria-hidden="true">→</span>
                <div className="sonarix-step">
                    <svg viewBox="0 0 160 100" aria-hidden="true">
                        {[22,48,70,38,88,58,76,32,52,22].map((height,i)=><rect key={i} className="sonarix-wave" x={13+i*14} y={(100-height)/2} width="8" height={height} rx="4" fill="currentColor" style={{animationDelay:`${i*0.11}s`}}/>)}
                    </svg>
                    <strong>Música</strong><span>Resposta sonora</span>
                </div>
            </section>
            <section className="sonarix-modes">
                {modes.map((mode,i)=><article key={mode.name}><span>0{i+1}</span><div><h2>{mode.name}</h2><p>{mode.description}</p></div></article>)}
            </section>
            <footer className="sonarix-actions">
                <div><span className="sonarix-status">{cameraReleased ? "CÂMERA LIBERADA PARA O SONARIX" : "DEMONSTRAÇÃO COOPERATIVA · ATÉ DOIS PARTICIPANTES"}</span><p>{cameraReleased ? "Abra o Sonarix no computador para iniciar a demonstração." : "Libere a câmera antes de abrir a aplicação Python."}</p></div>
                <div className="sonarix-buttons">
                    <button onClick={cameraReleased ? retryCamera : releaseCamera}>{cameraReleased ? "Reativar câmera" : "Liberar câmera"}</button>
                    <button onClick={nextPage}>Referências →</button>
                </div>
            </footer>
        </main>
    );
}
