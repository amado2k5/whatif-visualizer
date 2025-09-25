
import React, { useRef, useEffect, useState, useCallback } from 'react';
import * as d3 from 'd3';
import { WhiteboardStep } from '../types';
import { ResetIcon } from './icons';

interface WhiteboardProps {
  steps: WhiteboardStep[];
  onReset: () => void;
}

const VIEWBOX_WIDTH = 1000;
const VIEWBOX_HEIGHT = 1000;

export const Whiteboard: React.FC<WhiteboardProps> = ({ steps, onReset }) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const [currentStep, setCurrentStep] = useState(-1);
  const [narration, setNarration] = useState("Let's see what happens...");
  const [isAnimating, setIsAnimating] = useState(true);
  const zoomBehaviorRef = useRef<d3.ZoomBehavior<SVGSVGElement, unknown> | null>(null);

  const handleZoom = useCallback((event: d3.D3ZoomEvent<SVGSVGElement, unknown>) => {
    if (isAnimating) return;
    d3.select(svgRef.current!).select('g').attr('transform', event.transform.toString());
  }, [isAnimating]);
  
  // Initialize D3 zoom behavior
  useEffect(() => {
    const svg = d3.select(svgRef.current);
    if (!svg.node()) return;
  
    const zoomBehavior = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.2, 5])
      .on('zoom', handleZoom);
  
    zoomBehaviorRef.current = zoomBehavior;
    svg.call(zoomBehavior);
    
    // Disable zoom while animating
    svg.on('.zoom', isAnimating ? null : handleZoom);
  
  }, [isAnimating, handleZoom]);
  

  useEffect(() => {
    if (currentStep >= steps.length - 1) {
        setIsAnimating(false);
        setNarration("Animation complete. You can now pan and zoom to explore.");
        return;
    }

    const step = steps[currentStep + 1];
    const delay = step?.duration || 1500;

    const timeoutId = setTimeout(() => {
      setCurrentStep(prev => prev + 1);
    }, delay);

    return () => clearTimeout(timeoutId);
  }, [currentStep, steps]);

  useEffect(() => {
    if (!svgRef.current || currentStep < 0) return;

    const svg = d3.select(svgRef.current);
    const g = svg.select<SVGGElement>('g.content');
    const step = steps[currentStep];
    
    setNarration(step.description);

    switch (step.type) {
      case 'draw':
        if (step.svgPath && step.position) {
          const path = g.append('path')
            .attr('d', step.svgPath)
            .attr('transform', `translate(${step.position.x}, ${step.position.y})`)
            .attr('fill', 'none')
            .attr('stroke', 'white')
            .attr('stroke-width', 2);
          if (step.id) path.attr('id', step.id);

          const totalLength = path.node()!.getTotalLength();
          path.attr('stroke-dasharray', `${totalLength} ${totalLength}`)
            .attr('stroke-dashoffset', totalLength)
            .transition()
            .duration(1000)
            .ease(d3.easeLinear)
            .attr('stroke-dashoffset', 0);
        }
        break;
      
      case 'write':
        if (step.text && step.position) {
          const text = g.append('text')
            .attr('x', step.position.x)
            .attr('y', step.position.y)
            .attr('fill', 'white')
            .attr('font-size', step.fontSize || 16)
            .attr('font-family', 'sans-serif')
            .attr('opacity', 0)
            .text(step.text);
          if (step.id) text.attr('id', step.id);

          text.transition()
            .duration(1000)
            .attr('opacity', 1);
        }
        break;
      
      case 'color':
        if (step.targetId && step.color) {
          g.select(`#${step.targetId}`)
            .transition()
            .duration(500)
            .attr('fill', step.color)
            .attr('stroke', step.color);
        }
        break;

      case 'erase':
        if (step.targetId) {
            g.select(`#${step.targetId}`)
                .transition()
                .duration(500)
                .attr('opacity', 0)
                .remove();
        }
        break;

      case 'pan':
        if (step.targetPosition && zoomBehaviorRef.current) {
            const currentTransform = d3.zoomTransform(svg.node()!);
            svg.transition().duration(1000).call(
              zoomBehaviorRef.current.transform,
              d3.zoomIdentity
                .translate(VIEWBOX_WIDTH / 2 - step.targetPosition.x * currentTransform.k, VIEWBOX_HEIGHT / 2 - step.targetPosition.y * currentTransform.k)
                .scale(currentTransform.k)
            );
        }
        break;

      case 'zoom':
        if (step.zoomLevel && zoomBehaviorRef.current) {
            svg.transition().duration(1000).call(
              zoomBehaviorRef.current.scaleTo, 
              step.zoomLevel
            );
        }
        break;
    }
  }, [currentStep, steps]);

  return (
    <div className="w-full h-[calc(100vh-8rem)] flex flex-col items-center justify-center bg-gray-800 rounded-lg shadow-2xl p-4 relative">
        <div className="w-full border-2 border-gray-600 rounded-lg overflow-hidden relative" style={{aspectRatio: '1/1'}}>
            <svg ref={svgRef} viewBox={`0 0 ${VIEWBOX_WIDTH} ${VIEWBOX_HEIGHT}`} className="w-full h-full cursor-grab active:cursor-grabbing">
                <rect width="100%" height="100%" fill="#1f2937" />
                <g className="content"></g>
            </svg>
            <div className="absolute top-0 left-0 w-full p-4 bg-gradient-to-b from-gray-800 to-transparent pointer-events-none">
                <p className="text-center text-lg text-gray-300">{narration}</p>
            </div>
        </div>
        <button
            onClick={onReset}
            className="absolute top-6 right-6 bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-4 rounded-full transition-all duration-300 transform hover:scale-110 flex items-center gap-2"
        >
            <ResetIcon />
            Start Over
        </button>
    </div>
  );
};
