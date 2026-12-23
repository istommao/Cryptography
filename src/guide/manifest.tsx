import React from 'react';
import {
  GoalsFigure,
  MapFigure,
  HttpsFigure,
  PyramidFigure,
  TrafficFigure,
  SectionCards,
} from './figures';
import { Timeline, Chooser } from './tools';

// 指南栏目的图解与互动组件：
//   Markdown 中用 <Fig name="guide/键名"></Fig> 与 <Tool name="guide/键名"></Tool> 引用
export const figures: Record<string, React.ComponentType<any>> = {
  goals: GoalsFigure,
  map: MapFigure,
  https: HttpsFigure,
  pyramid: PyramidFigure,
  traffic: TrafficFigure,
  sections: SectionCards,
};

export const tools: Record<string, React.ComponentType<any>> = {
  timeline: Timeline,
  chooser: Chooser,
};
