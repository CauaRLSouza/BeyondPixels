export interface Neuron {
    weights: number[];
    bias: number;
}

export interface NeuronResult {
    weightedInputs: number[];
    sum: number;
    activation: number;
}

export function relu(value: number): number {
    return Math.max(0, value);
}

export function calculateNeuron(
    inputs: number[],
    weights: number[],
    bias: number
): NeuronResult {
    const weightedInputs = inputs.map(
        (input, index) => input * weights[index]
    );

    const sum = weightedInputs.reduce(
        (total, value) => total + value,
        bias
    );

    return {
        weightedInputs,
        sum,
        activation: relu(sum)
    };
}

export function calculateLayer(
    inputs: number[],
    neurons: Neuron[]
): NeuronResult[] {
    return neurons.map(neuron =>
        calculateNeuron(
            inputs,
            neuron.weights,
            neuron.bias
        )
    );
}

export function forwardPropagation(
    inputs: number[],
    layers: Neuron[][]
): NeuronResult[][] {
    let currentInputs = [...inputs];

    return layers.map(layer => {
        const results = calculateLayer(
            currentInputs,
            layer
        );

        currentInputs = results.map(
            result => result.activation
        );

        return results;
    });
}

export function createNetwork(
    weights: number[],
    bias: number
): Neuron[][] {
    return [
        [
            {
                weights: [0.4, 0.6],
                bias: 0.1
            },
            {
                weights: [...weights],
                bias
            },
            {
                weights: [-0.3, 0.8],
                bias: 0.2
            },
            {
                weights: [0.9, -0.4],
                bias: -0.1
            }
        ],
        [
            {
                weights: [0.5, 0.7, -0.2, 0.4],
                bias: 0.1
            },
            {
                weights: [-0.4, 0.8, 0.6, 0.3],
                bias: 0.2
            },
            {
                weights: [0.7, -0.3, 0.5, 0.8],
                bias: -0.1
            }
        ],
        [
            {
                weights: [0.6, -0.2, 0.8],
                bias: 0.1
            },
            {
                weights: [-0.3, 0.9, 0.4],
                bias: 0.2
            }
        ]
    ];
}