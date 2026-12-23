export interface TrainingParameters {
    input: number;
    weight: number;
    bias: number;
    target: number;
    learningRate: number;
}

export interface TrainingResult {
    prediction: number;
    error: number;
    loss: number;
    gradient: number;
}

export interface TrainingStep {
    iteration: number;
    weight: number;
    prediction: number;
    loss: number;
}

export const initialParameters: TrainingParameters = {
    input: 0.5,
    weight: 0.4,
    bias: 0.1,
    target: 1,
    learningRate: 0.1
};

export function evaluate(
    parameters: TrainingParameters
): TrainingResult {
    const {
        input,
        weight,
        bias,
        target
    } = parameters;

    const prediction = input * weight + bias;
    const error = prediction - target;
    const loss = error ** 2;
    const gradient = 2 * error * input;

    return {
        prediction,
        error,
        loss,
        gradient
    };
}

export function train(
    parameters: TrainingParameters
): TrainingParameters {
    const result = evaluate(parameters);

    return {
        ...parameters,
        weight:
            parameters.weight -
            parameters.learningRate *
            result.gradient
    };
}

export function createTrainingStep(
    parameters: TrainingParameters,
    iteration: number
): TrainingStep {
    const result = evaluate(parameters);

    return {
        iteration,
        weight: parameters.weight,
        prediction: result.prediction,
        loss: result.loss
    };
}

export function trainMultiple(
    parameters: TrainingParameters,
    iterations: number,
    startingIteration = 0
) {
    let current = { ...parameters };

    const history: TrainingStep[] = [];

    for (let i = 0; i < iterations; i++) {
        current = train(current);

        history.push(
            createTrainingStep(
                current,
                startingIteration + i + 1
            )
        );
    }

    return {
        parameters: current,
        history
    };
}