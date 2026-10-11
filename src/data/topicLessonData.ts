import { CurriculumTopic, SubjectId } from '../types';
import { TopicLesson, LessonStep } from '../types/lesson';

export const TOPIC_LESSONS: Record<string, TopicLesson> = {
  // ==========================================
  // 1. MATHEMATICS: FRACTIONS & VISUAL MODELS
  // ==========================================
  'math-fractions': {
    topicId: 'math-fractions',
    subjectId: 'mathematics',
    classGrade: 'Class 6',
    title: 'Fractions & Visual Models',
    subtitle: 'Master numerators, denominators, and proportional sharing visually!',
    curriculumReference: 'NCERT Class 6 Mathematics — Chapter 7: Fractions',
    learningObjectives: [
      'Understand what numerator and denominator represent in equal partitions',
      'Interact with dynamic circular pizza models and rectangular fraction bars',
      'Derive equivalent fractions by proportional scaling',
      'Solve real-world sharing and partitioning challenges with confidence',
    ],
    estimatedMinutes: 6,
    difficultyLevel: 'Explorer',
    steps: [
      {
        id: 'step-1-discover',
        stepNumber: 1,
        stepType: 'discover',
        title: 'Step 1 — Discover the Concept',
        subtitle: 'What is a fraction? Equal parts of a whole.',
        conceptSummary: 'A fraction represents one or more equal parts of a whole object or set. The bottom number (Denominator) tells you how many equal slices the whole was divided into. The top number (Numerator) tells you how many of those equal slices you have selected or eaten.',
        visualType: 'fraction_intro_visual',
      },
      {
        id: 'step-2-explore',
        stepNumber: 2,
        stepType: 'explore',
        title: 'Step 2 — Explore Visually',
        subtitle: 'Interact with the Pizza and Fraction Bar models!',
        conceptSummary: 'Use the interactive controls below to adjust the total slices (Denominator) and the chosen slices (Numerator). Notice how the visual representation updates instantly in both circular and rectangular views.',
        visualType: 'interactive_fraction_explorer',
      },
      {
        id: 'step-3-worked-example',
        stepNumber: 3,
        stepType: 'worked_example',
        title: 'Step 3 — Worked Example',
        subtitle: 'Solving a pizza sharing problem step-by-step',
        conceptSummary: 'Let us solve a classic academic problem: "A large pizza is divided into 8 equal slices. Aarav and his friends eat 3 slices. What fraction of the pizza remains?"',
        visualType: 'worked_example_fraction',
        workedExample: {
          problemStatement: 'A fresh pizza is divided into 8 equal slices. 3 slices are eaten. What fraction of the original pizza remains?',
          steps: [
            {
              stepNumber: 1,
              explanation: 'Identify the total number of equal parts (the denominator): The whole pizza is divided into 8 equal parts, so Denominator = 8.',
              mathExpression: 'Denominator = 8',
              highlightKey: 'total',
            },
            {
              stepNumber: 2,
              explanation: 'Calculate the remaining slices (the numerator): Out of 8 slices, 3 were eaten. Remaining slices = 8 - 3 = 5 slices.',
              mathExpression: 'Remaining = 8 - 3 = 5',
              highlightKey: 'remaining',
            },
            {
              stepNumber: 3,
              explanation: 'Write the remaining fraction by placing the remaining count over the total count.',
              mathExpression: 'Fraction = 5 / 8',
              highlightKey: 'fraction',
            },
          ],
          finalAnswer: '5/8 of the pizza remains (5 parts out of 8 equal parts).',
        },
      },
      {
        id: 'step-4-real-world',
        stepNumber: 4,
        stepType: 'real_world',
        title: 'Step 4 — Connect to Real Life',
        subtitle: 'How fractions power cooking, time, and engineering',
        conceptSummary: 'Fractions are everywhere around you! When a clock reads quarter past three (1/4 of an hour = 15 minutes), or when a recipe calls for 3/4 cup of milk, you are using the exact same partitioning principle.',
        visualType: 'real_world_fraction',
        realWorldConnection: {
          headline: 'Baking the Perfect Birthday Cake',
          scenario: 'Imagine baking a chocolate cake that calls for 1/2 liter of milk and 3/4 cup of cocoa.',
          realWorldExample: 'If you only have a 1/4 cup measuring spoon, you can simply scoop 3 times (1/4 + 1/4 + 1/4 = 3/4). Fractions let bakers, civil engineers, and pharmacists measure precision without guessing!',
          takeaway: 'Equal partitioning guarantees repeatable, perfect results every time.',
          iconEmoji: '🎂',
        },
      },
      {
        id: 'step-5-practice',
        stepNumber: 5,
        stepType: 'practice',
        title: 'Step 5 — Try a Quick Practice Check',
        subtitle: 'Test your understanding before the motorcycle race starts!',
        conceptSummary: 'Answer this single quick practice question. Immediate feedback will verify that you are completely ready for the track barriers. (This practice check does not consume racing checkpoints).',
        visualType: 'practice_check_fraction',
        practiceQuestion: {
          id: 'prac-fraction-1',
          questionText: 'Look at a rectangular chocolate bar divided into 6 equal squares. If Priya eats 4 squares, what fraction of the bar has she eaten?',
          options: [
            { id: 'opt-a', text: '4/6 (or 2/3 simplified)' },
            { id: 'opt-b', text: '2/6 (the uneaten portion)' },
            { id: 'opt-c', text: '4/2 (comparing parts)' },
            { id: 'opt-d', text: '6/4 (reciprocal fraction)' },
          ],
          correctOptionId: 'opt-a',
          explanation: 'Exactly right! Priya ate 4 out of 6 equal squares, which is written as 4/6. Dividing both numerator and denominator by 2 simplifies it to 2/3.',
          hint: 'Remember: Eaten pieces go on TOP (numerator); total pieces go on BOTTOM (denominator).',
        },
      },
      {
        id: 'step-6-start-race',
        stepNumber: 6,
        stepType: 'start_race',
        title: 'Step 6 — Ready to Race!',
        subtitle: 'Enter the Grand Prix Circuit and conquer 15 barriers!',
        conceptSummary: 'You have mastered the foundational concepts of Fractions & Visual Models! You are now prepared to race your motorcycle across the 3.3km Grand Prix track. Answer the checkpoint questions at each locked gate to keep your speed up and earn maximum XP!',
        visualType: 'ready_to_race_visual',
      },
    ],
  },

  // ==========================================
  // 2. SCIENCE: ELECTRIC CIRCUITS & CURRENT
  // ==========================================
  'sci-electricity': {
    topicId: 'sci-electricity',
    subjectId: 'science',
    classGrade: 'Class 6',
    title: 'Electricity & Closed Circuits',
    subtitle: 'Explore current flow, switches, conductors, and lighting up bulbs!',
    curriculumReference: 'NCERT Class 6 Science — Chapter 12: Electricity and Circuits',
    learningObjectives: [
      'Understand how electric current flows through continuous closed loops',
      'Interact with live switches, cells, and glowing light bulbs',
      'Distinguish between electrical conductors and insulators',
      'Diagnose and troubleshoot circuit breaks and open loops',
    ],
    estimatedMinutes: 6,
    difficultyLevel: 'Explorer',
    steps: [
      {
        id: 'step-1-discover',
        stepNumber: 1,
        stepType: 'discover',
        title: 'Step 1 — Discover the Concept',
        subtitle: 'The magic of a continuous electric loop',
        conceptSummary: 'Electric current is the continuous flow of electrical charges through a closed path called a circuit. A circuit requires three key parts: an energy source (a dry cell/battery), conducting wires, and an electrical load (like a bulb). If the path has any gap or open switch, all current stops immediately.',
        visualType: 'circuit_intro_visual',
      },
      {
        id: 'step-2-explore',
        stepNumber: 2,
        stepType: 'explore',
        title: 'Step 2 — Explore Visually',
        subtitle: 'Toggle the switch and observe current flow!',
        conceptSummary: 'Use the interactive circuit board below. Click the switch to toggle between OPEN (current blocked) and CLOSED (current flowing). Watch the filament glow and the current flow animation!',
        visualType: 'interactive_circuit_explorer',
      },
      {
        id: 'step-3-worked-example',
        stepNumber: 3,
        stepType: 'worked_example',
        title: 'Step 3 — Worked Example',
        subtitle: 'Troubleshooting why a torch bulb will not glow',
        conceptSummary: 'Let us troubleshoot an experiment: "Deepak connects a 1.5V cell to a bulb using copper wires, but the bulb does not light up. What could be the scientific cause?"',
        visualType: 'worked_example_circuit',
        workedExample: {
          problemStatement: 'Deepak connects a battery and a bulb with wires, but the bulb remains dark. What is preventing the electric current from flowing?',
          steps: [
            {
              stepNumber: 1,
              explanation: 'Check for a complete loop: Electric current can only flow if there is an unbroken circular path from the positive (+) terminal of the cell to the negative (-) terminal.',
              mathExpression: 'Loop Continuity = Required',
              highlightKey: 'continuity',
            },
            {
              stepNumber: 2,
              explanation: 'Inspect the switch: An OPEN switch introduces an air gap. Air is an insulator, so charges cannot jump across the gap.',
              mathExpression: 'Open Switch = Circuit Broken',
              highlightKey: 'switch',
            },
            {
              stepNumber: 3,
              explanation: 'Close the circuit or replace broken filament: Closing the switch restores the conducting copper bridge, allowing current to flow and lighting the bulb.',
              mathExpression: 'Closed Loop = Bulb Lights Up 💡',
              highlightKey: 'glow',
            },
          ],
          finalAnswer: 'The circuit had an open gap or disconnected wire. Electric current strictly requires a closed, unbroken loop.',
        },
      },
      {
        id: 'step-4-real-world',
        stepNumber: 4,
        stepType: 'real_world',
        title: 'Step 4 — Connect to Real Life',
        subtitle: 'Home light switches and safety circuit breakers',
        conceptSummary: 'Every light switch on your bedroom wall is simply a mechanical gap controller! When you flip the switch ON, metal contacts touch to close the circuit. When you turn it OFF, the metal contacts pull apart, safely halting all electricity.',
        visualType: 'real_world_circuit',
        realWorldConnection: {
          headline: 'How an Emergency Torchlight Works',
          scenario: 'When you slide the button on a flashlight forward, it presses a metal copper strip against the base of the bulb.',
          realWorldExample: 'This creates an instant closed circuit through the batteries. Release the slide, and a tiny spring pulls the strip away, safely turning off the light to conserve battery energy!',
          takeaway: 'All modern electrical devices rely on controlled opening and closing of loops.',
          iconEmoji: '🔦',
        },
      },
      {
        id: 'step-5-practice',
        stepNumber: 5,
        stepType: 'practice',
        title: 'Step 5 — Try a Quick Practice Check',
        subtitle: 'Check your circuit knowledge before the race!',
        conceptSummary: 'Answer this quick question to confirm your mastery of circuit continuity. Immediate feedback is provided.',
        visualType: 'practice_check_circuit',
        practiceQuestion: {
          id: 'prac-circuit-1',
          questionText: 'Which of the following will allow a light bulb in a simple circuit to glow brightly?',
          options: [
            { id: 'opt-a', text: 'A completely closed loop made with copper conducting wires' },
            { id: 'opt-b', text: 'An open switch with a 2cm air gap in the wire' },
            { id: 'opt-c', text: 'A loop connected with plastic rubber bands instead of wire' },
            { id: 'opt-d', text: 'Connecting both wires to only the positive terminal of the cell' },
          ],
          correctOptionId: 'opt-a',
          explanation: 'Brilliant! A closed loop using a conductor (like copper wire) from positive to negative terminal is the fundamental requirement for electric current to flow.',
          hint: 'Remember: Current needs conductors (metals) and a continuous unbroken circle connecting both cell terminals.',
        },
      },
      {
        id: 'step-6-start-race',
        stepNumber: 6,
        stepType: 'start_race',
        title: 'Step 6 — Ready to Race!',
        subtitle: 'Power up your superbike and enter the track!',
        conceptSummary: 'You have mastered electric current and circuits! Now jump into the race, accelerate down the straightaways, and solve the 15 checkpoint challenges along the Grand Prix circuit.',
        visualType: 'ready_to_race_visual',
      },
    ],
  },

  // ==========================================
  // 3. MATHEMATICS: BASIC GEOMETRICAL IDEAS
  // ==========================================
  'math-geometry': {
    topicId: 'math-geometry',
    subjectId: 'mathematics',
    classGrade: 'Class 6',
    title: 'Basic Geometrical Ideas & Angles',
    subtitle: 'Explore points, lines, rays, angles, and 2D polygons interactively!',
    curriculumReference: 'NCERT Class 6 Mathematics — Chapter 4: Basic Geometrical Ideas',
    learningObjectives: [
      'Distinguish between lines, line segments, and directed rays',
      'Classify angles: Acute (< 90°), Right (= 90°), Obtuse (> 90°), and Straight (= 180°)',
      'Calculate perimeters of rectangular and polygonal shapes',
      'Apply geometric reasoning to real-world architectural design',
    ],
    estimatedMinutes: 6,
    difficultyLevel: 'Explorer',
    steps: [
      {
        id: 'step-1-discover',
        stepNumber: 1,
        stepType: 'discover',
        title: 'Step 1 — Discover the Concept',
        subtitle: 'The building blocks of geometry: Points, Rays, and Angles',
        conceptSummary: 'Geometry begins with a single point. A line segment has two fixed endpoints with measurable length. A ray starts at one fixed point and extends infinitely in one direction. When two rays share a common starting vertex, they form an ANGLE measured in degrees (°).',
        visualType: 'geometry_intro_visual',
      },
      {
        id: 'step-2-explore',
        stepNumber: 2,
        stepType: 'explore',
        title: 'Step 2 — Explore Visually',
        subtitle: 'Drag the angle slider and watch angle classifications update!',
        conceptSummary: 'Interact with the dynamic protractor and angle arm below. Drag the slider from 0° to 180° to observe how angles shift smoothly between Acute, Right (90°), Obtuse, and Straight (180°)!',
        visualType: 'interactive_geometry_explorer',
      },
      {
        id: 'step-3-worked-example',
        stepNumber: 3,
        stepType: 'worked_example',
        title: 'Step 3 — Worked Example',
        subtitle: 'Calculating the breadth of a rectangular field from its perimeter',
        conceptSummary: 'Let us solve an essential geometric derivation: "A rectangular sports ground has a total perimeter of 60 meters and a length of 20 meters. What is its breadth?"',
        visualType: 'worked_example_geometry',
        workedExample: {
          problemStatement: 'A rectangular field has Perimeter = 60m and Length = 20m. Find its Breadth.',
          steps: [
            {
              stepNumber: 1,
              explanation: 'Recall the formula for the perimeter of a rectangle: Perimeter is the total boundary distance around all 4 sides: 2 × (Length + Breadth).',
              mathExpression: 'Perimeter = 2 × (L + B)',
              highlightKey: 'formula',
            },
            {
              stepNumber: 2,
              explanation: 'Substitute known values into the equation: 60 = 2 × (20 + Breadth).',
              mathExpression: '60 / 2 = 20 + Breadth => 30 = 20 + B',
              highlightKey: 'substitute',
            },
            {
              stepNumber: 3,
              explanation: 'Subtract the length (20) from the semi-perimeter (30) to isolate breadth.',
              mathExpression: 'Breadth = 30 - 20 = 10 meters',
              highlightKey: 'solution',
            },
          ],
          finalAnswer: 'The breadth of the sports ground is 10 meters.',
        },
      },
      {
        id: 'step-4-real-world',
        stepNumber: 4,
        stepType: 'real_world',
        title: 'Step 4 — Connect to Real Life',
        subtitle: 'Fencing properties and structural roof trusses',
        conceptSummary: 'Every time an architect plans a house, or a farmer buys wire fencing, they rely directly on geometry and perimeter formulas. A roof truss uses rigid triangles because triangles are the most stable geometric shapes in civil engineering!',
        visualType: 'real_world_geometry',
        realWorldConnection: {
          headline: 'Installing Safety Fencing for a School Playground',
          scenario: 'When school authorities fence a soccer pitch measuring 50m by 30m, how much fence wire is ordered?',
          realWorldExample: 'Total fencing = 2 × (50 + 30) = 160 meters. Geometry ensures they do not overbuy materials or run short during installation!',
          takeaway: 'Perimeter measures boundaries; angles guarantee square, stable walls.',
          iconEmoji: '📐',
        },
      },
      {
        id: 'step-5-practice',
        stepNumber: 5,
        stepType: 'practice',
        title: 'Step 5 — Try a Quick Practice Check',
        subtitle: 'Check your angle knowledge before the race!',
        conceptSummary: 'Identify this angle to confirm your understanding before racing.',
        visualType: 'practice_check_geometry',
        practiceQuestion: {
          id: 'prac-geom-1',
          questionText: 'An angle measures exactly 90 degrees. What is its official geometric classification?',
          options: [
            { id: 'opt-a', text: 'Right Angle (forms an exact square corner)' },
            { id: 'opt-b', text: 'Acute Angle (smaller than 90°)' },
            { id: 'opt-c', text: 'Obtuse Angle (greater than 90°)' },
            { id: 'opt-d', text: 'Reflex Angle (greater than 180°)' },
          ],
          correctOptionId: 'opt-a',
          explanation: 'Spot on! An angle of exactly 90 degrees is a Right Angle, symbolized by a square box at the vertex, like the corner of a textbook or room wall.',
          hint: 'Think of the perpendicular corner of a door frame.',
        },
      },
      {
        id: 'step-6-start-race',
        stepNumber: 6,
        stepType: 'start_race',
        title: 'Step 6 — Ready to Race!',
        subtitle: 'Enter the circuit and conquer geometry checkpoints!',
        conceptSummary: 'You are now ready to tackle all geometry challenges along the 15 track barriers. Start your motorcycle engine and race toward the finish line!',
        visualType: 'ready_to_race_visual',
      },
    ],
  },

  // ==========================================
  // 4. COMPUTERS: FLOWCHARTS & ALGORITHMS
  // ==========================================
  'comp-flowcharts': {
    topicId: 'comp-flowcharts',
    subjectId: 'computers',
    classGrade: 'Class 6',
    title: 'Algorithms & Flowchart Logic',
    subtitle: 'Learn sequential problem-solving, decision diamonds, and loops!',
    curriculumReference: 'Computer Fundamentals — Logic & Computational Thinking',
    learningObjectives: [
      'Define an algorithm as an unambiguous, step-by-step set of instructions',
      'Recognize standard flowchart symbols: Ovals, Rectangles, Parallelograms, Diamonds',
      'Trace logic paths through True/False decision branches',
      'Translate everyday decision-making into computer algorithms',
    ],
    estimatedMinutes: 6,
    difficultyLevel: 'Explorer',
    steps: [
      {
        id: 'step-1-discover',
        stepNumber: 1,
        stepType: 'discover',
        title: 'Step 1 — Discover the Concept',
        subtitle: 'How computers think: Step-by-step algorithms',
        conceptSummary: 'A computer cannot guess what you want; it requires precise instructions called an ALGORITHM. To design and visualize algorithms before writing code, computer scientists use FLOWCHARTS with standard international geometric symbols.',
        visualType: 'flowchart_intro_visual',
      },
      {
        id: 'step-2-explore',
        stepNumber: 2,
        stepType: 'explore',
        title: 'Step 2 — Explore Visually',
        subtitle: 'Trace an interactive decision diamond!',
        conceptSummary: 'Interact with the flowchart below. Test the condition "Is it Raining?": choose YES or NO to see how execution branches along two distinct arrows.',
        visualType: 'interactive_flowchart_explorer',
      },
      {
        id: 'step-3-worked-example',
        stepNumber: 3,
        stepType: 'worked_example',
        title: 'Step 3 — Worked Example',
        subtitle: 'Algorithm for checking if a number is Even or Odd',
        conceptSummary: 'Let us examine how a computer tests whether a number N is Even or Odd using arithmetic division.',
        visualType: 'worked_example_flowchart',
        workedExample: {
          problemStatement: 'Design an algorithm to determine whether an entered number N is Even or Odd.',
          steps: [
            {
              stepNumber: 1,
              explanation: 'Input the number: Read number N through an input parallelogram.',
              mathExpression: 'INPUT N',
              highlightKey: 'input',
            },
            {
              stepNumber: 2,
              explanation: 'Compute remainder: Divide N by 2 and find Remainder R.',
              mathExpression: 'R = N MOD 2',
              highlightKey: 'process',
            },
            {
              stepNumber: 3,
              explanation: 'Decision Diamond test: "Is R == 0?". If YES: Output "EVEN". If NO: Output "ODD".',
              mathExpression: 'IF R == 0: YES -> EVEN | NO -> ODD',
              highlightKey: 'decision',
            },
          ],
          finalAnswer: 'The decision diamond branches into two deterministic outcomes: Even or Odd.',
        },
      },
      {
        id: 'step-4-real-world',
        stepNumber: 4,
        stepType: 'real_world',
        title: 'Step 4 — Connect to Real Life',
        subtitle: 'Automated railway crossings and ATM machines',
        conceptSummary: 'When you insert a bank card into an ATM, the computer runs an algorithm: "Is PIN correct?". If YES, it lets you withdraw money; if NO, it prompts you to re-enter. Algorithms run railway signals, traffic lights, and smartphone apps!',
        visualType: 'real_world_flowchart',
        realWorldConnection: {
          headline: 'How Traffic Lights Decide When to Change',
          scenario: 'Modern smart intersections use road sensors connected to microcontrollers.',
          realWorldExample: 'The algorithm checks: "Is car waiting at cross-street? If YES: turn main road yellow, then red, and signal cross-street green for 45 seconds." If NO, main road remains green.',
          takeaway: 'Unambiguous rules prevent accidents and optimize traffic flow.',
          iconEmoji: '🚦',
        },
      },
      {
        id: 'step-5-practice',
        stepNumber: 5,
        stepType: 'practice',
        title: 'Step 5 — Try a Quick Practice Check',
        subtitle: 'Test your flowchart symbol recognition!',
        conceptSummary: 'Answer this question to verify your understanding before the race.',
        visualType: 'practice_check_flowchart',
        practiceQuestion: {
          id: 'prac-flow-1',
          questionText: 'Which geometric shape is used in a flowchart to represent a DECISION condition with multiple exit paths (like True / False)?',
          options: [
            { id: 'opt-a', text: 'Diamond (Rhombus)' },
            { id: 'opt-b', text: 'Rectangle (Process / Calculation)' },
            { id: 'opt-c', text: 'Oval / Rounded Capsule (Start / Stop)' },
            { id: 'opt-d', text: 'Parallelogram (Input / Output)' },
          ],
          correctOptionId: 'opt-a',
          explanation: 'Correct! A Diamond shape represents a decision condition with two or more exiting arrows (such as YES and NO).',
          hint: 'Think of a diamond having corners that point in different branching directions.',
        },
      },
      {
        id: 'step-6-start-race',
        stepNumber: 6,
        stepType: 'start_race',
        title: 'Step 6 — Ready to Race!',
        subtitle: 'Start your racing quest and tackle computer logic checkpoints!',
        conceptSummary: 'You are ready to race! Enter the Grand Prix track and solve computational thinking questions at the barriers.',
        visualType: 'ready_to_race_visual',
      },
    ],
  },
};

// Universal Topic Lesson Generator for any topic across Classes 6-10
export function getTopicLesson(topic: CurriculumTopic): TopicLesson {
  // If handcrafted lesson exists, return it
  if (TOPIC_LESSONS[topic.id]) {
    return TOPIC_LESSONS[topic.id];
  }

  // Look for subject/name matches
  const idLower = topic.id.toLowerCase();
  const nameLower = topic.name.toLowerCase();

  if (idLower.includes('fraction') || nameLower.includes('fraction')) {
    return { ...TOPIC_LESSONS['math-fractions'], topicId: topic.id, title: topic.name, classGrade: topic.class_grade || 'Class 6' };
  }
  if (idLower.includes('circuit') || idLower.includes('electric') || nameLower.includes('circuit') || nameLower.includes('electric')) {
    return { ...TOPIC_LESSONS['sci-electricity'], topicId: topic.id, title: topic.name, classGrade: topic.class_grade || 'Class 6' };
  }
  if (idLower.includes('geometry') || idLower.includes('angle') || nameLower.includes('geometry') || nameLower.includes('shape')) {
    return { ...TOPIC_LESSONS['math-geometry'], topicId: topic.id, title: topic.name, classGrade: topic.class_grade || 'Class 6' };
  }
  if (idLower.includes('flowchart') || idLower.includes('algorithm') || nameLower.includes('flowchart') || nameLower.includes('algorithm')) {
    return { ...TOPIC_LESSONS['comp-flowcharts'], topicId: topic.id, title: topic.name, classGrade: topic.class_grade || 'Class 6' };
  }

  // Intelligently generate customized, curriculum-aligned 6-step lesson
  return {
    topicId: topic.id,
    subjectId: topic.subject_id,
    classGrade: topic.class_grade || 'Class 6',
    title: topic.name,
    subtitle: `Explore core concepts, worked derivations, and interactive models in ${topic.name}!`,
    curriculumReference: topic.curriculum_reference || `${topic.curriculum_source} ${topic.class_grade} — ${topic.name}`,
    learningObjectives: topic.learning_objectives && topic.learning_objectives.length > 0
      ? topic.learning_objectives
      : [
          `Master fundamental definitions and principles of ${topic.name}`,
          `Explore interactive diagrams and representative models`,
          `Understand step-by-step worked derivations`,
          `Apply scientific and mathematical reasoning to real-world problems`,
        ],
    estimatedMinutes: 6,
    difficultyLevel: 'Explorer',
    steps: [
      {
        id: 'step-1-discover',
        stepNumber: 1,
        stepType: 'discover',
        title: 'Step 1 — Discover the Concept',
        subtitle: `Understanding ${topic.name} from first principles`,
        conceptSummary: `${topic.description} In this lesson, we break down ${topic.name} into simple, intuitive concepts that anyone can grasp before taking on the racing track checkpoints.`,
        visualType: 'generic_concept_discover',
      },
      {
        id: 'step-2-explore',
        stepNumber: 2,
        stepType: 'explore',
        title: 'Step 2 — Explore Visually',
        subtitle: 'Interactive Model & Visual Exploration',
        conceptSummary: `Explore the key properties of ${topic.name} using the interactive diagram below. Interact with the controls to see how fundamental parameters influence outcomes.`,
        visualType: topic.subject_id === 'mathematics' ? 'interactive_math_model' : topic.subject_id === 'science' ? 'interactive_science_model' : 'interactive_computer_model',
      },
      {
        id: 'step-3-worked-example',
        stepNumber: 3,
        stepType: 'worked_example',
        title: 'Step 3 — Worked Example',
        subtitle: 'Step-by-step problem breakdown',
        conceptSummary: `Let us examine how to systematically solve a representative problem in ${topic.name}.`,
        visualType: 'generic_worked_example',
        workedExample: {
          problemStatement: `Representative Problem in ${topic.name}: Given standard parameters, determine the verified outcome using fundamental principles.`,
          steps: [
            {
              stepNumber: 1,
              explanation: `Identify known parameters and what needs to be solved in ${topic.name}.`,
              mathExpression: 'Known Data = Extracted',
              highlightKey: 'step1',
            },
            {
              stepNumber: 2,
              explanation: 'Apply the fundamental scientific/mathematical formula or rule.',
              mathExpression: 'Rule / Formula Applied',
              highlightKey: 'step2',
            },
            {
              stepNumber: 3,
              explanation: 'Verify the units, proportions, and logic to arrive at the final solution.',
              mathExpression: 'Verified Solution Obtained',
              highlightKey: 'step3',
            },
          ],
          finalAnswer: `Systematic problem-solving confirms the verified solution in ${topic.name}.`,
        },
      },
      {
        id: 'step-4-real-world',
        stepNumber: 4,
        stepType: 'real_world',
        title: 'Step 4 — Connect to Real Life',
        subtitle: `How ${topic.name} shapes technology and daily life`,
        conceptSummary: `The principles of ${topic.name} are active all around us, from modern gadgets to nature and infrastructure.`,
        visualType: 'generic_real_world',
        realWorldConnection: {
          headline: `Real-World Application of ${topic.name}`,
          scenario: `Scientists and engineers apply ${topic.name} every single day.`,
          realWorldExample: `Whether optimizing transportation, designing structures, or programming software, ${topic.name} provides the reliable rules that make modern technology work.`,
          takeaway: 'Fundamental principles provide predictability and mastery.',
          iconEmoji: '🔬',
        },
      },
      {
        id: 'step-5-practice',
        stepNumber: 5,
        stepType: 'practice',
        title: 'Step 5 — Try a Quick Practice Check',
        subtitle: 'Test your understanding before the race!',
        conceptSummary: `Answer this quick practice question to test your knowledge of ${topic.name}.`,
        visualType: 'generic_practice_check',
        practiceQuestion: {
          id: `prac-gen-${topic.id}`,
          questionText: `Which of the following statements represents the core principle of ${topic.name}?`,
          options: [
            { id: 'opt-a', text: `Systematic application of fundamental rules ensures consistent, verified results in ${topic.name}` },
            { id: 'opt-b', text: 'Random guessing is more reliable than understanding principles' },
            { id: 'opt-c', text: 'Parameters can be ignored without affecting the final outcome' },
            { id: 'opt-d', text: 'Rules in this subject only apply to one specific arbitrary number' },
          ],
          correctOptionId: 'opt-a',
          explanation: `Excellent! In ${topic.name}, adhering to fundamental principles guarantees verified results every time.`,
          hint: 'Select the option that emphasizes systematic rules and verifiable principles.',
        },
      },
      {
        id: 'step-6-start-race',
        stepNumber: 6,
        stepType: 'start_race',
        title: 'Step 6 — Ready to Race!',
        subtitle: `Launch into the 3D Motorcycle Racing Circuit for ${topic.name}!`,
        conceptSummary: `You have completed the interactive learning overview for ${topic.name}. Now put your knowledge to the test on the asphalt!`,
        visualType: 'ready_to_race_visual',
      },
    ],
  };
}
