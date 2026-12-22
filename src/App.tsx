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
                        {pageIndex === 0
                            ? <Opening />
                            : <PlaceholderPage page={page} />}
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