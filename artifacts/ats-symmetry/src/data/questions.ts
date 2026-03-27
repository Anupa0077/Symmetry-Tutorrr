export type Difficulty = "easy" | "medium" | "hard";

export interface RemediationQuestion {
  question: string;
  options: string[];
  correctAnswer: string;
}

export interface Question {
  id: number;
  difficulty: Difficulty;
  conceptTag: string;
  misconceptionTag: string;
  question: string;
  options: string[];
  correctAnswer: string;
  hint: string;
  feedbackWrong: string;
  remedialContent: string;
  explanation: string;
  remedialQuestions: RemediationQuestion[];
}

export interface Module {
  id: string;
  title: string;
  description: string;
  unit: string;
  skills: string[];
  questions: Question[];
}

const module1Questions: Question[] = [
  {
    id: 1,
    difficulty: "easy",
    conceptTag: "line_symmetry_definition",
    misconceptionTag: "confusing_symmetry_with_other_lines",
    question: "A line which divides a figure into two identical mirror halves is called:",
    options: ["Line of symmetry", "Diagonal", "Perimeter", "Axis of rotation"],
    correctAnswer: "Line of symmetry",
    hint: "Think about a mirror — it creates identical halves.",
    feedbackWrong: "A line of symmetry creates mirror images of each half.",
    remedialContent: "A line of symmetry divides a figure into two parts that are exact mirror images of each other. When you fold along this line, both halves overlap perfectly.",
    explanation: "A line of symmetry divides a figure into two mirror-image halves.",
    remedialQuestions: [
      { question: "A mirror dividing line is called:", options: ["Line of symmetry", "Radius", "Side", "Edge"], correctAnswer: "Line of symmetry" },
      { question: "Which line creates identical halves?", options: ["Symmetry line", "Diagonal", "Perimeter", "Angle"], correctAnswer: "Symmetry line" }
    ]
  },
  {
    id: 2,
    difficulty: "easy",
    conceptTag: "no_symmetry_shapes",
    misconceptionTag: "all_shapes_are_symmetric",
    question: "Which shape has NO line of symmetry?",
    options: ["Scalene triangle", "Square", "Circle", "Rectangle"],
    correctAnswer: "Scalene triangle",
    hint: "Look at the sides — if all sides are unequal, can it be symmetric?",
    feedbackWrong: "Not all shapes are symmetric. A shape with all unequal sides cannot be folded to match.",
    remedialContent: "A scalene triangle has all three sides of different lengths. Because no two sides match, there is no way to fold it so the two halves overlap. It has 0 lines of symmetry.",
    explanation: "A scalene triangle has no equal sides, so no line of symmetry exists.",
    remedialQuestions: [
      { question: "Which has 0 symmetry lines?", options: ["Scalene", "Square", "Circle", "Rectangle"], correctAnswer: "Scalene" },
      { question: "No symmetry shape:", options: ["Scalene triangle", "Circle", "Square", "Rectangle"], correctAnswer: "Scalene triangle" }
    ]
  },
  {
    id: 3,
    difficulty: "easy",
    conceptTag: "square_symmetry",
    misconceptionTag: "missing_diagonals",
    question: "How many lines of symmetry does a square have?",
    options: ["2", "4", "3", "1"],
    correctAnswer: "4",
    hint: "Don't forget the diagonals! Count all folds that work.",
    feedbackWrong: "A square has more than 2 lines — include the two diagonals as well.",
    remedialContent: "A square has 4 lines of symmetry: one vertical, one horizontal, and two diagonal lines. Each of these fold the square into two equal halves.",
    explanation: "A square has 4 lines of symmetry: vertical, horizontal, and 2 diagonals.",
    remedialQuestions: [
      { question: "Square symmetry count:", options: ["4", "2", "3", "1"], correctAnswer: "4" },
      { question: "Square folds into equal halves:", options: ["4", "2", "3", "1"], correctAnswer: "4" }
    ]
  },
  {
    id: 4,
    difficulty: "easy",
    conceptTag: "rectangle_symmetry",
    misconceptionTag: "diagonal_confusion",
    question: "How many lines of symmetry does a rectangle have?",
    options: ["1", "2", "3", "4"],
    correctAnswer: "2",
    hint: "Try folding along the diagonals — do the corners meet?",
    feedbackWrong: "A rectangle's diagonals do NOT create lines of symmetry. Only vertical and horizontal lines work.",
    remedialContent: "A rectangle has only 2 lines of symmetry: the vertical midline and the horizontal midline. Unlike a square, the diagonals of a rectangle do NOT create lines of symmetry because the corners don't match up.",
    explanation: "Only vertical and horizontal midlines work for a rectangle — not the diagonals.",
    remedialQuestions: [
      { question: "Rectangle symmetry lines:", options: ["2", "4", "1", "3"], correctAnswer: "2" },
      { question: "Shape with exactly 2 symmetry lines:", options: ["Rectangle", "Square", "Circle", "Triangle"], correctAnswer: "Rectangle" }
    ]
  },
  {
    id: 5,
    difficulty: "easy",
    conceptTag: "letter_vertical_symmetry",
    misconceptionTag: "visual_error",
    question: "Which letter has a vertical line of symmetry?",
    options: ["A", "F", "G", "R"],
    correctAnswer: "A",
    hint: "A vertical line of symmetry means the left and right halves are mirror images.",
    feedbackWrong: "Check whether the left half is a mirror of the right half.",
    remedialContent: "The letter A has a vertical line of symmetry — its left and right halves are mirror images of each other. Letters like F, G, and R do not have this property.",
    explanation: "The letter A has equal left and right halves when divided by a vertical line.",
    remedialQuestions: [
      { question: "Vertical symmetry letter:", options: ["A", "F", "G", "R"], correctAnswer: "A" },
      { question: "Mirror left-right:", options: ["A", "L", "F", "P"], correctAnswer: "A" }
    ]
  },
  {
    id: 6,
    difficulty: "easy",
    conceptTag: "letter_horizontal_symmetry",
    misconceptionTag: "wrong_orientation",
    question: "Which letter has a horizontal line of symmetry?",
    options: ["B", "C", "D", "E"],
    correctAnswer: "C",
    hint: "A horizontal line of symmetry means the top and bottom halves match.",
    feedbackWrong: "Check whether flipping the letter top-to-bottom gives the same shape.",
    remedialContent: "The letter C has a horizontal line of symmetry — its top half is a mirror of its bottom half. When you fold C along the middle horizontal line, both parts overlap.",
    explanation: "The letter C has matching top and bottom halves, giving it horizontal symmetry.",
    remedialQuestions: [
      { question: "Horizontal symmetry letter:", options: ["C", "A", "F", "G"], correctAnswer: "C" },
      { question: "Top-bottom mirror letter:", options: ["C", "R", "L", "P"], correctAnswer: "C" }
    ]
  },
  {
    id: 7,
    difficulty: "easy",
    conceptTag: "circle_symmetry",
    misconceptionTag: "finite_assumption",
    question: "How many lines of symmetry does a circle have?",
    options: ["0", "2", "Infinite", "4"],
    correctAnswer: "Infinite",
    hint: "Think about every possible diameter of the circle.",
    feedbackWrong: "A circle is perfectly round — every diameter is a line of symmetry, so there are unlimited lines.",
    remedialContent: "A circle has infinite lines of symmetry because every diameter (a line through the center) divides it into two equal halves. No matter what direction you draw a diameter, both sides match.",
    explanation: "Every diameter of a circle is a line of symmetry, giving it infinite lines.",
    remedialQuestions: [
      { question: "Circle symmetry:", options: ["Infinite", "2", "4", "0"], correctAnswer: "Infinite" },
      { question: "Any diameter is:", options: ["Symmetry line", "Side", "Angle", "Edge"], correctAnswer: "Symmetry line" }
    ]
  },
  {
    id: 8,
    difficulty: "easy",
    conceptTag: "triangle_symmetry",
    misconceptionTag: "triangle_confusion",
    question: "Which triangle has exactly ONE line of symmetry?",
    options: ["Scalene", "Isosceles", "Right angled", "Obtuse"],
    correctAnswer: "Isosceles",
    hint: "Which triangle type has exactly two equal sides?",
    feedbackWrong: "The number of symmetry lines relates to how many equal sides a triangle has.",
    remedialContent: "An isosceles triangle has exactly two equal sides. The line of symmetry goes from the vertex between the two equal sides down to the midpoint of the unequal side. This gives it exactly 1 line of symmetry.",
    explanation: "An isosceles triangle has one axis of symmetry through the vertex of the equal sides.",
    remedialQuestions: [
      { question: "One symmetry triangle:", options: ["Isosceles", "Scalene", "Right", "Obtuse"], correctAnswer: "Isosceles" },
      { question: "Triangle symmetric once:", options: ["Isosceles", "Equilateral", "Scalene", "Right"], correctAnswer: "Isosceles" }
    ]
  },
  {
    id: 9,
    difficulty: "easy",
    conceptTag: "regular_polygon",
    misconceptionTag: "partial_definition",
    question: "A regular polygon means:",
    options: ["All sides equal", "All angles equal", "Both sides and angles equal", "None of these"],
    correctAnswer: "Both sides and angles equal",
    hint: "Regular means uniform — both dimensions must match.",
    feedbackWrong: "A regular polygon requires BOTH equal sides and equal angles.",
    remedialContent: "A regular polygon has all sides of the same length AND all interior angles of the same measure. For example, a regular hexagon has 6 equal sides and 6 equal angles of 120° each.",
    explanation: "A regular polygon has equal sides AND equal angles — both conditions are required.",
    remedialQuestions: [
      { question: "Regular means:", options: ["Both equal", "Only sides", "Only angles", "None"], correctAnswer: "Both equal" },
      { question: "Uniform polygon:", options: ["Equal sides & angles", "Only sides", "Only angles", "None"], correctAnswer: "Equal sides & angles" }
    ]
  },
  {
    id: 10,
    difficulty: "easy",
    conceptTag: "equilateral_triangle",
    misconceptionTag: "underestimating_symmetry",
    question: "How many lines of symmetry does an equilateral triangle have?",
    options: ["1", "2", "3", "4"],
    correctAnswer: "3",
    hint: "Draw a line from each vertex to the midpoint of the opposite side.",
    feedbackWrong: "An equilateral triangle has more than 1 line — each of its 3 vertices gives one line.",
    remedialContent: "An equilateral triangle has 3 lines of symmetry. Each line goes from one vertex to the midpoint of the opposite side. Since all three sides are equal, all three lines work.",
    explanation: "Each of the 3 vertices gives one line of symmetry, for a total of 3.",
    remedialQuestions: [
      { question: "Equilateral symmetry:", options: ["3", "2", "1", "4"], correctAnswer: "3" },
      { question: "Equal triangle folds:", options: ["3", "2", "1", "4"], correctAnswer: "3" }
    ]
  }
];

const module2Questions: Question[] = [
  {
    id: 11,
    difficulty: "medium",
    conceptTag: "polygon_rule",
    misconceptionTag: "rule_not_applied",
    question: "How many lines of symmetry does a regular pentagon have?",
    options: ["3", "4", "5", "6"],
    correctAnswer: "5",
    hint: "Use the rule: a regular polygon's symmetry lines = number of its sides.",
    feedbackWrong: "Apply the rule: for a regular polygon, number of symmetry lines = number of sides.",
    remedialContent: "For any regular polygon, the number of lines of symmetry equals the number of sides. A regular pentagon has 5 sides, so it has 5 lines of symmetry — one from each vertex to the midpoint of the opposite side.",
    explanation: "Pentagon has 5 sides → 5 lines of symmetry (one per side).",
    remedialQuestions: [
      { question: "Pentagon symmetry:", options: ["5", "4", "3", "6"], correctAnswer: "5" },
      { question: "5 sides → symmetry lines:", options: ["5", "4", "3", "6"], correctAnswer: "5" }
    ]
  },
  {
    id: 12,
    difficulty: "medium",
    conceptTag: "polygon_rule",
    misconceptionTag: "count_error",
    question: "How many lines of symmetry does a regular hexagon have?",
    options: ["3", "4", "6", "5"],
    correctAnswer: "6",
    hint: "Apply the n-sides rule for regular polygons.",
    feedbackWrong: "Use the rule: symmetry lines = number of sides. A hexagon has 6 sides.",
    remedialContent: "A regular hexagon has 6 sides and therefore 6 lines of symmetry: 3 connecting opposite vertices, and 3 connecting midpoints of opposite sides.",
    explanation: "Regular hexagon: 6 sides → 6 lines of symmetry.",
    remedialQuestions: [
      { question: "Hexagon symmetry:", options: ["6", "5", "4", "3"], correctAnswer: "6" },
      { question: "6-sided shape symmetry:", options: ["6", "4", "5", "3"], correctAnswer: "6" }
    ]
  },
  {
    id: 13,
    difficulty: "medium",
    conceptTag: "letter_both_symmetry",
    misconceptionTag: "partial_symmetry",
    question: "Which letter has BOTH horizontal and vertical symmetry?",
    options: ["H", "F", "L", "P"],
    correctAnswer: "H",
    hint: "Check both directions — left-right AND top-bottom.",
    feedbackWrong: "Very few letters have symmetry in both directions. Check which one works both ways.",
    remedialContent: "The letter H has both vertical symmetry (left-right mirror) and horizontal symmetry (top-bottom mirror). When you fold it either way, both halves overlap perfectly.",
    explanation: "H is symmetric both vertically and horizontally.",
    remedialQuestions: [
      { question: "Double symmetry letter:", options: ["H", "F", "L", "P"], correctAnswer: "H" },
      { question: "Both mirror letter:", options: ["H", "A", "C", "F"], correctAnswer: "H" }
    ]
  },
  {
    id: 14,
    difficulty: "medium",
    conceptTag: "shape_comparison",
    misconceptionTag: "square_rectangle_confusion",
    question: "Which shape has exactly TWO lines of symmetry?",
    options: ["Square", "Rectangle", "Equilateral triangle", "Circle"],
    correctAnswer: "Rectangle",
    hint: "A square has 4, a circle has infinite — which shape has exactly 2?",
    feedbackWrong: "A square has 4 lines and a circle has infinite. A rectangle has only 2: vertical and horizontal.",
    remedialContent: "A rectangle (that is not a square) has exactly 2 lines of symmetry: one vertical and one horizontal. Its diagonals do NOT count as lines of symmetry.",
    explanation: "Rectangle: only the vertical and horizontal midlines are lines of symmetry.",
    remedialQuestions: [
      { question: "2 symmetry shape:", options: ["Rectangle", "Square", "Circle", "Triangle"], correctAnswer: "Rectangle" },
      { question: "Exactly 2 folds:", options: ["Rectangle", "Square", "Circle", "Triangle"], correctAnswer: "Rectangle" }
    ]
  },
  {
    id: 15,
    difficulty: "medium",
    conceptTag: "no_symmetry_quadrilateral",
    misconceptionTag: "all_quads_symmetric",
    question: "Which of these shapes has NO line of symmetry?",
    options: ["Parallelogram", "Square", "Circle", "Equilateral triangle"],
    correctAnswer: "Parallelogram",
    hint: "Try folding a parallelogram — does either half match the other?",
    feedbackWrong: "Not all quadrilaterals are symmetric. A parallelogram has no line that divides it into two equal halves.",
    remedialContent: "A parallelogram has no lines of symmetry. Even though opposite sides are equal and parallel, no straight line can fold it so both halves overlap. (Note: it does have rotational symmetry of order 2.)",
    explanation: "No line divides a parallelogram into two equal mirror halves.",
    remedialQuestions: [
      { question: "No symmetry quadrilateral:", options: ["Parallelogram", "Square", "Rectangle", "Kite"], correctAnswer: "Parallelogram" },
      { question: "Zero symmetry shape:", options: ["Parallelogram", "Circle", "Square", "Triangle"], correctAnswer: "Parallelogram" }
    ]
  }
];

const module3Questions: Question[] = [
  {
    id: 16,
    difficulty: "medium",
    conceptTag: "rotational_symmetry_definition",
    misconceptionTag: "reflection_confusion",
    question: "A shape has rotational symmetry if it looks the same after being:",
    options: ["Rotated about a central point", "Reflected in a mirror", "Stretched", "Scaled up"],
    correctAnswer: "Rotated about a central point",
    hint: "Rotational symmetry is about turning, not flipping.",
    feedbackWrong: "Rotational symmetry means rotating around a fixed center point — not reflecting.",
    remedialContent: "A shape has rotational symmetry when you can rotate it around a central fixed point and it looks exactly the same before completing a full 360° turn. The fixed point is called the centre of rotation.",
    explanation: "Rotational symmetry: shape looks identical after rotation about its centre.",
    remedialQuestions: [
      { question: "Rotational symmetry means:", options: ["Looks same after rotation", "Mirror image", "Enlarged", "Scaled"], correctAnswer: "Looks same after rotation" },
      { question: "Centre of rotation is:", options: ["Fixed pivot point", "Mirror line", "Edge", "Vertex"], correctAnswer: "Fixed pivot point" }
    ]
  },
  {
    id: 17,
    difficulty: "medium",
    conceptTag: "order_of_rotation",
    misconceptionTag: "order_confusion",
    question: "The order of rotational symmetry of a square is:",
    options: ["2", "4", "8", "1"],
    correctAnswer: "4",
    hint: "How many times does a square look the same in one full 360° turn?",
    feedbackWrong: "Count how many positions in a full 360° rotation the square looks identical to its original.",
    remedialContent: "A square has rotational symmetry of order 4. At 90°, 180°, 270°, and 360°, the square looks exactly the same. Order = 360° ÷ angle of rotation = 360° ÷ 90° = 4.",
    explanation: "Square rotational order = 4 (looks the same at 90°, 180°, 270°, 360°).",
    remedialQuestions: [
      { question: "Square rotational order:", options: ["4", "2", "8", "1"], correctAnswer: "4" },
      { question: "360° ÷ 90° =", options: ["4", "2", "3", "6"], correctAnswer: "4" }
    ]
  },
  {
    id: 18,
    difficulty: "medium",
    conceptTag: "angle_of_rotation",
    misconceptionTag: "angle_formula",
    question: "What is the angle of rotation for a regular hexagon?",
    options: ["45°", "60°", "72°", "90°"],
    correctAnswer: "60°",
    hint: "Use the formula: angle = 360° ÷ number of sides.",
    feedbackWrong: "For a regular hexagon (6 sides): angle = 360° ÷ 6 = 60°.",
    remedialContent: "For any regular polygon, the angle of rotation = 360° ÷ number of sides. A regular hexagon has 6 sides, so: 360° ÷ 6 = 60°. The order of rotation is 6.",
    explanation: "Regular hexagon: 360° ÷ 6 sides = 60° angle of rotation, order = 6.",
    remedialQuestions: [
      { question: "Hexagon angle of rotation:", options: ["60°", "45°", "72°", "90°"], correctAnswer: "60°" },
      { question: "360° ÷ 6 =", options: ["60°", "45°", "72°", "120°"], correctAnswer: "60°" }
    ]
  },
  {
    id: 19,
    difficulty: "medium",
    conceptTag: "order_of_rotation",
    misconceptionTag: "rectangle_order",
    question: "What is the order of rotational symmetry of a rectangle?",
    options: ["1", "2", "4", "3"],
    correctAnswer: "2",
    hint: "Rotate a rectangle — at what angles does it look the same?",
    feedbackWrong: "A rectangle looks the same at 180° and 360°, giving it an order of 2.",
    remedialContent: "A rectangle has rotational symmetry of order 2. It looks the same at 180° (half turn) and 360° (full turn). The centre of rotation is the intersection of the diagonals.",
    explanation: "Rectangle: looks same at 180° and 360° → rotational order = 2.",
    remedialQuestions: [
      { question: "Rectangle rotational order:", options: ["2", "1", "4", "3"], correctAnswer: "2" },
      { question: "Shape with order 2 rotation:", options: ["Rectangle", "Square", "Pentagon", "Triangle"], correctAnswer: "Rectangle" }
    ]
  },
  {
    id: 20,
    difficulty: "medium",
    conceptTag: "centre_of_rotation",
    misconceptionTag: "centre_location",
    question: "The centre of rotation for a regular polygon is:",
    options: ["The centre of the polygon", "Any vertex", "The midpoint of one side", "An exterior point"],
    correctAnswer: "The centre of the polygon",
    hint: "Think about where the fixed pivot point would be for a regular shape.",
    feedbackWrong: "For any regular polygon, the centre of rotation is the central point equidistant from all vertices.",
    remedialContent: "For regular polygons, the centre of rotation is the centre of the polygon — the point equidistant from all vertices. When the polygon is rotated about this point, it maps onto itself.",
    explanation: "Centre of rotation for regular polygons = the central point of the polygon.",
    remedialQuestions: [
      { question: "Centre of rotation location:", options: ["Centre of polygon", "A vertex", "Side midpoint", "Outside"], correctAnswer: "Centre of polygon" },
      { question: "Fixed pivot for rotation:", options: ["Centre", "Corner", "Edge", "Outside"], correctAnswer: "Centre" }
    ]
  },
  {
    id: 21,
    difficulty: "hard",
    conceptTag: "equilateral_triangle_rotation",
    misconceptionTag: "triangle_rotation_order",
    question: "What is the order of rotational symmetry of an equilateral triangle?",
    options: ["1", "2", "3", "6"],
    correctAnswer: "3",
    hint: "An equilateral triangle looks the same at 120°, 240°, and 360°.",
    feedbackWrong: "An equilateral triangle looks identical at every 120° rotation, giving order = 3.",
    remedialContent: "An equilateral triangle has rotational symmetry of order 3. It looks the same at 120°, 240°, and 360°. Angle of rotation = 360° ÷ 3 = 120°. Centre of rotation is the centroid (intersection of medians).",
    explanation: "Equilateral triangle: 360° ÷ 120° = order 3.",
    remedialQuestions: [
      { question: "Equilateral triangle rotation order:", options: ["3", "2", "1", "6"], correctAnswer: "3" },
      { question: "Triangle looks same every:", options: ["120°", "90°", "60°", "180°"], correctAnswer: "120°" }
    ]
  }
];

const module4Questions: Question[] = [
  {
    id: 22,
    difficulty: "hard",
    conceptTag: "both_symmetries",
    misconceptionTag: "symmetry_type_confusion",
    question: "Which shape has BOTH line symmetry AND rotational symmetry?",
    options: ["Square", "Scalene triangle", "Parallelogram", "Trapezium"],
    correctAnswer: "Square",
    hint: "Think about which shape can be folded AND rotated to look the same.",
    feedbackWrong: "A square has 4 lines of symmetry AND rotational order 4 — it has both types.",
    remedialContent: "A square has both types of symmetry. Line symmetry: 4 lines (2 midlines + 2 diagonals). Rotational symmetry: order 4 (looks same at 90°, 180°, 270°, 360°). Many regular polygons possess both types of symmetry.",
    explanation: "Square has 4 lines of symmetry AND rotational order 4.",
    remedialQuestions: [
      { question: "Shape with both symmetries:", options: ["Square", "Scalene", "Parallelogram", "Trapezium"], correctAnswer: "Square" },
      { question: "Which has line AND rotational symmetry:", options: ["Square", "Right triangle", "Kite", "None"], correctAnswer: "Square" }
    ]
  },
  {
    id: 23,
    difficulty: "hard",
    conceptTag: "both_symmetries",
    misconceptionTag: "parallelogram_symmetry",
    question: "A parallelogram has rotational symmetry of order 2 but no line of symmetry. This means it has:",
    options: ["Only rotational symmetry", "Only line symmetry", "Both symmetries", "No symmetry at all"],
    correctAnswer: "Only rotational symmetry",
    hint: "Check: does a parallelogram have a line of symmetry? Does it have rotational symmetry?",
    feedbackWrong: "A parallelogram can be rotated 180° to look the same, but no fold line creates equal halves.",
    remedialContent: "A parallelogram has rotational symmetry of order 2 (looks same after 180° rotation) but zero lines of symmetry — you cannot fold it to get two matching halves. So it has ONLY rotational symmetry.",
    explanation: "Parallelogram: rotational order 2 but 0 lines of symmetry → only rotational symmetry.",
    remedialQuestions: [
      { question: "Parallelogram has:", options: ["Only rotational symmetry", "Only line symmetry", "Both", "Neither"], correctAnswer: "Only rotational symmetry" },
      { question: "No line of symmetry means:", options: ["Line symmetry absent", "Rotational absent", "Both absent", "Infinite lines"], correctAnswer: "Line symmetry absent" }
    ]
  },
  {
    id: 24,
    difficulty: "hard",
    conceptTag: "letter_both_symmetry",
    misconceptionTag: "letter_symmetry_type",
    question: "The letter S has rotational symmetry of order 2 but no line of symmetry. Which best describes it?",
    options: ["Only rotational symmetry", "Only line symmetry", "Both symmetries", "No symmetry"],
    correctAnswer: "Only rotational symmetry",
    hint: "Can you fold the letter S to get two equal halves? Can you rotate it 180° and get the same shape?",
    feedbackWrong: "The letter S looks the same after a 180° rotation but has no fold line that creates equal halves.",
    remedialContent: "The letter S has rotational symmetry of order 2 — rotate it 180° and it looks the same. However, it has no line of symmetry — there is no straight line that divides it into two matching halves.",
    explanation: "Letter S: 180° rotation looks same (order 2) but no line of symmetry.",
    remedialQuestions: [
      { question: "Letter S symmetry type:", options: ["Only rotational", "Only line", "Both", "None"], correctAnswer: "Only rotational" },
      { question: "S rotated 180° looks:", options: ["Same", "Different", "Flipped", "Enlarged"], correctAnswer: "Same" }
    ]
  },
  {
    id: 25,
    difficulty: "hard",
    conceptTag: "real_world_symmetry",
    misconceptionTag: "symmetry_type_identification",
    question: "A pinwheel (windmill) that looks the same after each quarter turn has rotational symmetry of order:",
    options: ["2", "4", "6", "3"],
    correctAnswer: "4",
    hint: "How many quarter turns fit in one full 360° rotation?",
    feedbackWrong: "A quarter turn is 90°. Order = 360° ÷ 90° = 4.",
    remedialContent: "If a pinwheel looks the same after each quarter turn (90°), then: Order = 360° ÷ 90° = 4. It has rotational symmetry of order 4, looking identical at 90°, 180°, 270°, and 360°.",
    explanation: "Quarter turn = 90°. Order = 360° ÷ 90° = 4.",
    remedialQuestions: [
      { question: "Quarter turn pinwheel order:", options: ["4", "2", "6", "3"], correctAnswer: "4" },
      { question: "360° ÷ 90° =", options: ["4", "3", "6", "2"], correctAnswer: "4" }
    ]
  }
];

export const modules: Module[] = [
  {
    id: "module1",
    title: "Line of Symmetry",
    description: "Learn about lines of symmetry, mirror reflection, and identifying axes of symmetry in different shapes.",
    unit: "Unit 1 — §14.1",
    skills: ["S1_1", "S1_2", "S1_3"],
    questions: module1Questions
  },
  {
    id: "module2",
    title: "Lines of Symmetry for Regular Polygons",
    description: "Discover the rule connecting a regular polygon's sides to its lines of symmetry.",
    unit: "Unit 2 — §14.2",
    skills: ["S2_1", "S2_2"],
    questions: module2Questions
  },
  {
    id: "module3",
    title: "Rotational Symmetry",
    description: "Explore rotational symmetry, order of rotation, angle of rotation, and centre of rotation.",
    unit: "Unit 3 — §14.3",
    skills: ["S3_1", "S3_2", "S3_3"],
    questions: module3Questions
  },
  {
    id: "module4",
    title: "Line & Rotational Symmetry Combined",
    description: "Integrate both symmetry types — identify which shapes have one, both, or neither type.",
    unit: "Unit 4 — §14.4",
    skills: ["S4_1", "S4_2"],
    questions: module4Questions
  }
];
