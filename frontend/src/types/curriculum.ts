//Course content types: units contain levels, levels contain theory and exercises.

//Point on the diagram canvas, in viewBox units.
export type Point = [number, number];

export type LabelSide = 'top' | 'bottom' | 'left' | 'right';

//Elements that <CircuitDiagram /> can draw.
export type CircuitElement =
  | { kind: 'wire'; points: Point[] }
  //Resistor between two points.
  | { kind: 'resistor'; from: Point; to: Point; label?: string; value?: string; side?: LabelSide; highlight?: boolean }
  //Voltage source: `from` is the (-) terminal and `to` the (+) terminal.
  | { kind: 'vsource'; from: Point; to: Point; label?: string; value?: string; side?: LabelSide }
  //Current source: the arrow points from `from` to `to`.
  | { kind: 'isource'; from: Point; to: Point; label?: string; value?: string; side?: LabelSide }
  //Junction dot with an optional label.
  | { kind: 'node'; at: Point; label?: string; side?: LabelSide; open?: boolean }
  | { kind: 'ground'; at: Point }
  //Current arrow annotation.
  | { kind: 'arrow'; from: Point; to: Point; label?: string; side?: LabelSide; highlight?: boolean }
  //Mesh current: arc with an arrowhead.
  | { kind: 'mesh'; at: Point; label: string; ccw?: boolean }
  | { kind: 'text'; at: Point; text: string; anchor?: 'start' | 'middle' | 'end'; muted?: boolean };

export type Diagram = { type: 'circuit'; width: number; height: number; elements: CircuitElement[]; caption?: string };

//Physical quantities and the units accepted for each.
export type Quantity =
  | 'voltage'
  | 'current'
  | 'resistance'
  | 'power'
  | 'charge'
  | 'energy'
  | 'time';

export type NumericAnswer = {
  type: 'numeric';
  quantity: Quantity;
  //Expected value in SI units (V, A, Ω, W, C, J, s).
  value: number;
  //Relative tolerance (0.02 = ±2 %).
  tolerance?: number;
  //Symbol of the unknown, e.g. "I" or "V_b".
  symbol: string;
};

export type ChoiceAnswer = {
  type: 'choice';
  options: { id: string; text: string }[];
  correct: string;
};

export type Exercise = {
  id: string;
  title: string;
  prompt: string;
  diagram?: Diagram;
  answer: NumericAnswer | ChoiceAnswer;
  hint: string;
  //Correct procedure, step by step.
  procedure: string[];
  //Final result as text, shown next to the procedure.
  result: string;
  source?: string;
};

export type Formula = {
  //Formula in LaTeX, rendered with KaTeX.
  tex: string;
  desc?: string;
  //Meaning of each variable, e.g. "V: volts".
  vars?: string[];
  //Book and equation number the formula is taken from, e.g. "Flores, ec. (2.7)".
  source?: string;
};

export type WorkedExample = {
  title: string;
  statement: string;
  diagram?: Diagram;
  steps: string[];
  result: string;
  source?: string;
};

//A source the theory is based on; url turns it into a link.
export type Reference = { text: string; url?: string };

export type Theory = {
  intro: string[];
  keyPoints: string[];
  //Books and videos the concepts follow, listed under the concept tab.
  references?: Reference[];
  formulas: Formula[];
  examples: WorkedExample[];
};

//A video from the course author's channel, shown as a theory tab between the concept and the formulas.
export type LevelVideo = {
  youtubeId: string;
  //Short tab label, e.g. "Video nodos".
  tab: string;
  title: string;
  description: string;
  source?: string;
};

export type Level = {
  id: string;
  number: number;
  unitId: string;
  title: string;
  short: string;
  icon: string;
  theory: Theory;
  exercises: Exercise[];
  //Theory tabs, in this order, between the concept and the formulas.
  videos?: LevelVideo[];
};

export type Unit = {
  id: string;
  number: number;
  title: string;
  description: string;
  levels: Level[];
};