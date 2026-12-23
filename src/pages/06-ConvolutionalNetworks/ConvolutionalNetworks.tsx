import { useState } from "react";
import "./ConvolutionalNetworks.css";

const image = Array.from({ length: 8 }, (_, r) => Array.from({ length: 8 }, (_, c) => r >= 2 && r <= 5 && c >= 2 && c <= 5 ? 1 : 0));
const kernels = {
    vertical: [[-1, 0, 1], [-1, 0, 1], [-1, 0, 1]],
    horizontal: [[-1, -1, -1], [0, 0, 0], [1, 1, 1]]
};
type Filter = keyof typeof kernels;

export default function ConvolutionalNetworks() {
    const [filter, setFilter] = useState<Filter>("vertical");
    const [position, setPosition] = useState([2, 0]);
    const [pool, setPool] = useState(false);
    const [r, c] = position;
    const kernel = kernels[filter];
    const convolve = (y: number, x: number) => kernel.reduce((sum, row, i) => sum + row.reduce((s, weight, j) => s + weight * image[y + i][x + j], 0), 0);
    const features = Array.from({ length: 6 }, (_, y) => Array.from({ length: 6 }, (_, x) => Math.max(0, convolve(y, x))));
    const pooled = Array.from({ length: 3 }, (_, y) => Array.from({ length: 3 }, (_, x) => Math.max(features[y*2][x*2], features[y*2+1][x*2], features[y*2][x*2+1], features[y*2+1][x*2+1])));
    const raw = convolve(r,c);
    const pr = Math.floor(r/2), pc = Math.floor(c/2);
    function select(y: number, x: number) { setPosition([y,x]); }
    function advance() { const next = (r*6+c+1)%36; select(Math.floor(next/6),next%6); }
    return (
        <main className="cnn-page">
            <header className="cnn-heading"><span>REDES NEURAIS CONVOLUCIONAIS</span><h1>Reconhecendo <em>padrões.</em></h1></header>
            <div className="cnn-content">
                <section className="cnn-theory">
                    <article><h2>Convolução</h2><p>Um filtro percorre regiões da imagem, destacando características locais, como bordas e texturas.</p></article>
                    <article><h2>Mapa de características</h2><p>Registra as respostas do filtro em cada posição. A função ReLU elimina valores negativos.</p></article>
                    <article><h2>Pooling</h2><p>Reduz as dimensões do mapa. O max pooling preserva a maior ativação de cada região.</p></article>
                    <article><h2>Filtros aprendidos</h2><p>Durante o treinamento, a rede aprende os pesos dos filtros que ajudam a resolver sua tarefa.</p></article>
                </section>
                <section className="cnn-demo">
                    <div className="cnn-toolbar"><button className={filter === "vertical" ? "active" : ""} onClick={() => setFilter("vertical")}>Bordas verticais</button><button className={filter === "horizontal" ? "active" : ""} onClick={() => setFilter("horizontal")}>Bordas horizontais</button></div>
                    <div className="cnn-matrices">
                        <div className="cnn-matrix-block"><h3>Imagem <span>8 × 8</span></h3><div className="cnn-matrix" style={{gridTemplateColumns:"repeat(8,1fr)"}}>{image.flatMap((row,y)=>row.map((v,x)=><div key={`${y}-${x}`} className={`cnn-cell ${v ? "lit" : ""} ${y>=r&&y<r+3&&x>=c&&x<c+3 ? "selected" : ""}`}>{v}</div>))}</div></div>
                        <span className="cnn-operator">×</span>
                        <div className="cnn-matrix-block"><h3>Kernel <span>3 × 3</span></h3><div className="cnn-matrix" style={{gridTemplateColumns:"repeat(3,1fr)"}}>{kernel.flat().map((v,i)=><div key={i} className={`cnn-cell ${v<0?"negative":v>0?"positive":""}`}>{v}</div>)}</div></div>
                        <span className="cnn-operator">→</span>
                        <div className="cnn-matrix-block"><h3>Mapa <span>6 × 6</span></h3><div className="cnn-matrix" style={{gridTemplateColumns:"repeat(6,1fr)"}}>{features.flatMap((row,y)=>row.map((v,x)=><button key={`${y}-${x}`} aria-label={`Mapa linha ${y+1}, coluna ${x+1}, valor ${v}`} className={`cnn-cell ${v?"positive":""} ${pool&&Math.floor(y/2)===pr&&Math.floor(x/2)===pc?"pool-selected":""} ${y===r&&x===c?"selected":""}`} onClick={()=>select(y,x)}>{v}</button>))}</div></div>
                    </div>
                    <div className="cnn-calculation"><div><span>CONVOLUÇÃO</span><strong>{raw}</strong></div><span>→</span><div><span>ReLU</span><strong>{Math.max(0,raw)}</strong></div><button onClick={advance}>Próxima região</button></div>
                    <div className="cnn-pooling"><div><h3>Max pooling · 2 × 2</h3><p>Passo 2 · saída 3 × 3</p><button className={pool?"active":""} onClick={()=>setPool(v=>!v)}>{pool?"Ocultar seleção":"Explorar pooling"}</button></div><div className="cnn-matrix cnn-pooled" style={{gridTemplateColumns:"repeat(3,1fr)"}}>{pooled.flatMap((row,y)=>row.map((v,x)=><button key={`${y}-${x}`} className={`cnn-cell ${v?"positive":""} ${pool&&y===pr&&x===pc?"selected":""}`} onClick={()=>{setPool(true);select(y*2,x*2);}}>{v}</button>))}</div></div>
                    <p className="cnn-note">Filtros fixos para demonstração · passo 1 · sem preenchimento</p>
                </section>
            </div>
        </main>
    );
}
