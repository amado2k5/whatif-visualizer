
import React, { useState, useEffect } from 'react';

const messages = [
    "Consulting the cosmos...",
    "Reticulating splines...",
    "Bending reality...",
    "Calculating consequences...",
    "Unfolding possibilities...",
    "Sketching the timeline...",
    "Generating the unimaginable...",
];

export const LoadingSpinner: React.FC = () => {
    const [messageIndex, setMessageIndex] = useState(0);

    useEffect(() => {
        const intervalId = setInterval(() => {
            setMessageIndex(prevIndex => (prevIndex + 1) % messages.length);
        }, 2000);

        return () => clearInterval(intervalId);
    }, []);

    return (
        <div className="flex flex-col items-center justify-center text-center">
            <div className="w-16 h-16 border-4 border-dashed rounded-full animate-spin border-purple-500"></div>
            <p className="text-xl text-gray-300 mt-4 transition-opacity duration-500">
                {messages[messageIndex]}
            </p>
        </div>
    );
};
