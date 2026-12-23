import { useState } from "react";
import { AnimatePresence, motion, useIsPresent } from "motion/react";
import { useNavigation } from "../../core/NavigationContext";
import { useCommand } from "../../hooks/useCommand";
import "./Technologies.css";

const technologies = [
    { name: "OpenCV", category: "PROCESSAMENTO", color: "#4DE3E4", description: "Biblioteca para trabalhar com imagens e vídeos.", topics: [["Entrada", "Captura quadros de uma câmera ou carrega imagens."], ["Transformação", "Aplica filtros, conversões de cor e operações geométricas."], ["Saída", "Entrega imagens processadas para outras etapas do sistema."]], stages: ["Câmera", "Pixels", "Filtros"], example: "Preparar os quadros de vídeo para análise em tempo real." },
    { name: "YOLO", category: "DETECÇÃO", color: "#FFD174", description: "Família de modelos para detectar objetos em imagens.", topics: [["Localização", "Estima caixas delimitadoras ao redor dos objetos."], ["Classificação", "Associa categorias e pontuações às detecções."], ["Inferência", "Processa imagens com parâmetros previamente treinados."]], stages: ["Imagem", "Rede", "Caixas"], example: "Localizar pessoas e objetos em um quadro de vídeo." },
    { name: "MediaPipe", category: "RASTREAMENTO", color: "#5DE1A2", description: "Ferramentas e modelos para análise de dados multimídia.", topics: [["Landmarks", "Estima pontos de referência de mãos, rosto e corpo."], ["Coordenadas", "Representa posições por valores numéricos."], ["Interpretação", "A aplicação usa esses pontos para reconhecer movimentos e gestos."]], stages: ["Câmera", "Landmarks", "Gestos"], example: "Transformar movimentos das mãos em comandos de interface." },
    { name: "PyTorch / TensorFlow", category: "APRENDIZADO", color: "#5388FB", description: "Frameworks para desenvolver e executar modelos de aprendizado de máquina.", topics: [["Arquitetura", "Permitem definir camadas e operações de uma rede neural."], ["Treinamento", "Calculam gradientes e auxiliam na atualização dos parâmetros."], ["Inferência", "Executam o modelo treinado sobre novos dados."]], stages: ["Dados", "Treinamento", "Modelo"], example: "Treinar uma rede para reconhecer padrões em imagens." }
];

function Diagram({ index }: { index: number }) {
    const color = technologies[index].color;
    return <svg viewBox="0 0 240 100" aria-hidden="true">
        {index === 0 && Array.from({ length: 45 }, (_, i) => <rect key={i} x={12 + i % 9 * 24} y={5 + Math.floor(i / 9) * 18} width="20" height="14" rx="2" fill={color} opacity={.12 + ((i * 7) % 9) / 12} />)}
        {index === 1 && <g fill="none" stroke={color} strokeWidth="2"><circle cx="78" cy="27" r="13"/><path d="M78 40V72M55 54L78 44L101 54M78 72L62 94M78 72L94 94"/><rect x="46" y="8" width="65" height="88" strokeDasharray="5 3"/><rect x="140" y="38" width="65" height="48" rx="4"/><circle cx="172" cy="62" r="12"/></g>}
        {index === 2 && <g stroke={color} strokeWidth="2" fill="none">{[[65,45,24,8],[95,22,18,0],[125,15,0,0],[155,26,-5,0],[182,43,-10,0]].map(([x,y,dx,dy],i)=><g key={i}><path d={`M120 91 L${x+dx} 62 L${x} ${y} L${x-8} ${y+dy-10}`}/>{[[120,91],[x+dx,62],[x,y],[x-8,y+dy-10]].map(([a,b],j)=><circle key={j} cx={a} cy={b} r="4" fill={color}/>)}</g>)}</g>}
        {index === 3 && <g stroke={color}>{[25,80,135,190].map((x,i)=><g key={x}>{[20,50,80].map(y=><g key={y}>{i<3&&[20,50,80].map(z=><line key={z} x1={x} y1={y} x2={x+55} y2={z} opacity=".25"/>)}<circle cx={x} cy={y} r="8" fill="#132B3D" strokeWidth="2"/></g>)}</g>)}</g>}
    </svg>;
}

export default function Technologies() {
    const [selected, setSelected] = useState<number | null>(null);
    const { setMode } = useNavigation();
    const isPresent = useIsPresent();
    function open(index: number) { setSelected(index); setMode("exploration"); }
    function close() { setSelected(null); setMode("normal"); }
    useCommand("ZOOM_OUT", close, isPresent && selected !== null);
    useCommand("BACK", close, isPresent && selected !== null);
    const item = selected === null ? null : technologies[selected];
    return <main className="tech-page">
        <AnimatePresence mode="wait" initial={false}>
            {item === null ? <motion.div className="tech-screen" key="overview" initial={{opacity:0,scale:1.06}} animate={{opacity:1,scale:1}} exit={{opacity:0,scale:1.08}} transition={{duration:.25}}>
                <header className="tech-heading"><span>FERRAMENTAS</span><h1>Da teoria à <em>tecnologia.</em></h1><p>Da captura de imagens à interpretação de padrões.</p></header>
                <section className="tech-grid">{technologies.map((tech,index)=><button key={tech.name} className="tech-card" onClick={()=>open(index)}><span className="tech-category" style={{color:tech.color}}>{tech.category}</span><Diagram index={index}/><h2>{tech.name}</h2><p>{tech.description}</p><span className="tech-explore">Explorar →</span></button>)}</section>
            </motion.div> : <motion.div className="tech-screen tech-detail" key={item.name} initial={{opacity:0,scale:.88}} animate={{opacity:1,scale:1}} exit={{opacity:0,scale:.88}} transition={{duration:.25}}>
                <header className="tech-heading"><span style={{color:item.color}}>{item.category}</span><h1>{item.name}</h1><p>{item.description}</p></header>
                <div className="tech-detail-content"><section className="tech-topics">{item.topics.map(([title,body])=><article key={title}><h2>{title}</h2><p>{body}</p></article>)}</section><section className="tech-visual"><Diagram index={selected!}/><div className="tech-stages">{item.stages.map((stage,i)=><div key={stage}><span>0{i+1}</span><strong>{stage}</strong></div>)}</div><p>{item.example}</p></section></div>
                <button className="tech-back" onClick={close}>← Voltar às ferramentas</button>
            </motion.div>}
        </AnimatePresence>
    </main>;
}
