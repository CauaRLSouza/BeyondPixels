import type { PageDefinition } from "../types/navigation";

export const pages: PageDefinition[] = [
    {
        id: 0,
        title: "Beyond Pixels",
        module: "Abertura",
        description: "Dos pixels à música",
        mode: "immersive"
    },
    {
        id: 1,
        title: "O que significa uma máquina enxergar?",
        module: "Fundamentos",
        description: "Inteligência artificial, machine learning, deep learning e visão computacional.",
        mode: "normal"
    },
    {
        id: 2,
        title: "Além da imagem",
        module: "Imagens",
        description: "Pixels, resolução e representação RGB.",
        mode: "normal"
    },
    {
        id: 3,
        title: "Transformar para interpretar",
        module: "Processamento",
        description: "Filtros, transformações e operações sobre pixels.",
        mode: "normal"
    },
    {
        id: 4,
        title: "Do neurônio à rede",
        module: "Redes neurais",
        description: "Entradas, pesos, viés, ativação e conexões.",
        mode: "normal"
    },
    {
        id: 5,
        title: "Como uma máquina aprende?",
        module: "Aprendizado",
        description: "Previsão, perda, treinamento e inferência.",
        mode: "normal"
    },
    {
        id: 6,
        title: "Reconhecendo padrões",
        module: "Redes convolucionais",
        description: "Convolução, mapas de características e pooling.",
        mode: "normal"
    },
    {
        id: 7,
        title: "Da teoria à tecnologia",
        module: "Ferramentas",
        description: "OpenCV, YOLO, MediaPipe, PyTorch e TensorFlow.",
        mode: "normal"
    },
    {
        id: 8,
        title: "O corpo como interface",
        module: "Reconhecimento gestual",
        description: "Da imagem capturada à interpretação dos movimentos.",
        mode: "normal"
    },
    {
        id: 9,
        title: "Sonarix",
        module: "Demonstração",
        description: "Transformando movimentos em música.",
        mode: "immersive"
    },
    {
        id: 10,
        title: "Referências",
        module: "Encerramento",
        description: "Fundamentação científica e referências bibliográficas.",
        mode: "normal"
    }
];