
import { AnimatePresence } from "motion/react";
import { CameraProvider } from "./core/CameraContext";

import {
    NavigationProvider,
    useNavigation
} from "./core/NavigationContext";

import { useKeyboardNavigation } from "./hooks/useKeyboardNavigation";
import { useMouseCommands } from "./hooks/useMouseCommands";

import PresentationLayout from "./layouts/PresentationLayout";
import PageTransition from "./transitions/PageTransition";
import PlaceholderPage from "./components/PlaceholderPage";
import CustomCursor from "./components/CustomCursor";

import Opening from "./pages/00-Opening/Opening";
import Fundamentals from "./pages/01-Fundamentals/Fundamentals";
import Images from "./pages/02-Images/Images";
import Processing from "./pages/03-Processing/Processing";
import NeuralNetworks from "./pages/04-NeuralNetworks/NeuralNetworks";
import Learning from "./pages/05-Learning/Learning.tsx";
import ConvolutionalNetworks from "./pages/06-ConvolutionalNetworks/ConvolutionalNetworks";
import Technologies from "./pages/07-Technologies/Technologies";
import GestureRecognition from "./pages/08-GestureRecognition/GestureRecognition";
import Sonarix from "./pages/09-Sonarix/Sonarix";
import References from "./pages/10-References/References";

import "./styles/presentation.css";
import "./styles/cursor.css";
import "./styles/exploration.css";
import "./styles/responsive.css";

function Presentation() {
    const {
        page,
        pageIndex,
        direction
    } = useNavigation();

    useKeyboardNavigation();
    useMouseCommands();

    function renderPage() {
        switch (pageIndex) {
            case 0:
                return <Opening />;

            case 1:
                return <Fundamentals />;

            case 2:
                return <Images />;

            case 3:
                return <Processing />;

            case 4:
                return <NeuralNetworks />;

            case 5:
                return <Learning />;

            case 6:
                return <ConvolutionalNetworks />;

            case 7:
                return <Technologies />;

            case 8:
                return <GestureRecognition />;

            case 9:
                return <Sonarix />;

            case 10:
                return <References />;

            default:
                return <PlaceholderPage page={page} />;
        }
    }

    return (
        <>
            <PresentationLayout>
                <AnimatePresence
                    mode="wait"
                    custom={direction}
                >
                    <PageTransition
                        key={pageIndex}
                        direction={direction}
                    >
                        {renderPage()}
                    </PageTransition>
                </AnimatePresence>
            </PresentationLayout>

            <CustomCursor />
        </>
    );
}

export default function App() {
    return (
        <CameraProvider>
            <NavigationProvider>
                <Presentation />
            </NavigationProvider>
        </CameraProvider>
    );
}
