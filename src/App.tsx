import { AnimatePresence } from "motion/react";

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

import "./styles/presentation.css";
import "./styles/cursor.css";
import "./styles/exploration.css";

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
        <NavigationProvider>
            <Presentation />
        </NavigationProvider>
    );
}