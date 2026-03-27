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
  remedialQuestions: [RemediationQuestion, RemediationQuestion];
}

export interface Module {
  id: string;
  title: string;
  description: string;
  unit: string;
  questions: Question[];
}

// All 36 questions directly from the question bank PDF
// remedialQuestions[0] = shown on 1st wrong answer (retry 1)
// remedialQuestions[1] = shown on 2nd wrong answer (retry 2)
// After 3rd wrong → remedialContent is shown, then advance

const allQuestions: Question[] = [
  {
    id: 1, difficulty: "easy", conceptTag: "line_symmetry_definition", misconceptionTag: "confusing_symmetry_with_other_lines",
    question: "A line which divides a figure into two identical mirror halves is called:",
    options: ["Line of symmetry", "Diagonal", "Perimeter", "Axis of rotation"],
    correctAnswer: "Line of symmetry",
    hint: "Think about a mirror — it creates identical halves.",
    feedbackWrong: "It creates mirror images, not just any line.",
    remedialContent: "A line of symmetry divides a figure into two parts that are exact mirror images of each other. When you fold along this line, both halves overlap perfectly. It is also called the axis of symmetry.",
    explanation: "It divides a figure into two mirror-image halves.",
    remedialQuestions: [
      { question: "A mirror dividing line is called:", options: ["Line of symmetry", "Radius", "Side", "Edge"], correctAnswer: "Line of symmetry" },
      { question: "Which line creates identical halves?", options: ["Symmetry line", "Diagonal", "Perimeter", "Angle"], correctAnswer: "Symmetry line" }
    ]
  },
  {
    id: 2, difficulty: "easy", conceptTag: "no_symmetry_shapes", misconceptionTag: "all_shapes_are_symmetric",
    question: "Which shape has NO line of symmetry?",
    options: ["Scalene triangle", "Square", "Circle", "Rectangle"],
    correctAnswer: "Scalene triangle",
    hint: "Look at the sides — if all sides are unequal, can it be folded to match?",
    feedbackWrong: "Not all shapes are symmetric. Unequal sides mean no fold line works.",
    remedialContent: "A scalene triangle has all three sides of different lengths. Because no two sides match, there is no line along which you can fold it so the two halves overlap. It has 0 lines of symmetry.",
    explanation: "Scalene triangle has no equal sides, so no symmetry.",
    remedialQuestions: [
      { question: "Which has 0 symmetry lines?", options: ["Scalene", "Square", "Circle", "Rectangle"], correctAnswer: "Scalene" },
      { question: "No symmetry shape:", options: ["Scalene triangle", "Circle", "Square", "Rectangle"], correctAnswer: "Scalene triangle" }
    ]
  },
  {
    id: 3, difficulty: "easy", conceptTag: "square_symmetry", misconceptionTag: "missing_diagonals",
    question: "How many lines of symmetry does a square have?",
    options: ["2", "4", "3", "1"],
    correctAnswer: "4",
    hint: "Don't forget to count the diagonals too!",
    feedbackWrong: "A square has more than 2 lines — the two diagonals also count.",
    remedialContent: "A square has 4 lines of symmetry: one vertical midline, one horizontal midline, and two diagonal lines. Each of these folds the square into two perfectly overlapping halves.",
    explanation: "Vertical, horizontal and 2 diagonals = 4 lines.",
    remedialQuestions: [
      { question: "Square symmetry count:", options: ["4", "2", "3", "1"], correctAnswer: "4" },
      { question: "Square folds into equal halves how many ways?", options: ["4", "2", "3", "1"], correctAnswer: "4" }
    ]
  },
  {
    id: 4, difficulty: "easy", conceptTag: "rectangle_symmetry", misconceptionTag: "diagonal_confusion",
    question: "How many lines of symmetry does a rectangle have?",
    options: ["1", "2", "3", "4"],
    correctAnswer: "2",
    hint: "Try folding along the diagonals — do the corners meet exactly?",
    feedbackWrong: "A rectangle's diagonals do NOT work as lines of symmetry — only vertical and horizontal midlines do.",
    remedialContent: "A rectangle has only 2 lines of symmetry: the vertical midline and the horizontal midline. Unlike a square, the diagonals of a rectangle do NOT create lines of symmetry because the corners don't match up when folded.",
    explanation: "Only vertical and horizontal lines work for a rectangle.",
    remedialQuestions: [
      { question: "Rectangle symmetry lines:", options: ["2", "4", "1", "3"], correctAnswer: "2" },
      { question: "Shape with exactly 2 symmetry lines:", options: ["Rectangle", "Square", "Circle", "Triangle"], correctAnswer: "Rectangle" }
    ]
  },
  {
    id: 5, difficulty: "easy", conceptTag: "letter_vertical_symmetry", misconceptionTag: "visual_error",
    question: "Which letter has a vertical line of symmetry?",
    options: ["A", "F", "G", "R"],
    correctAnswer: "A",
    hint: "A vertical line of symmetry: left and right halves are mirror images.",
    feedbackWrong: "Check carefully — which letter looks the same when reflected left-to-right?",
    remedialContent: "The letter A has a vertical line of symmetry. Its left and right halves are mirror images of each other. If you fold the letter A along the center vertical line, both sides overlap. Letters F, G, and R do not have this property.",
    explanation: "Left and right halves of A match when divided vertically.",
    remedialQuestions: [
      { question: "Vertical symmetry letter:", options: ["A", "F", "G", "R"], correctAnswer: "A" },
      { question: "Mirror left-right letter:", options: ["A", "L", "F", "P"], correctAnswer: "A" }
    ]
  },
  {
    id: 6, difficulty: "easy", conceptTag: "letter_horizontal_symmetry", misconceptionTag: "wrong_orientation",
    question: "Which letter has a horizontal line of symmetry?",
    options: ["B", "C", "D", "E"],
    correctAnswer: "C",
    hint: "A horizontal line of symmetry: top and bottom halves match.",
    feedbackWrong: "Check which letter's top half is a mirror of its bottom half.",
    remedialContent: "The letter C has a horizontal line of symmetry. Its top half is a mirror of its bottom half. When you fold C along the middle horizontal line, both parts overlap perfectly.",
    explanation: "Top and bottom halves of C match when divided horizontally.",
    remedialQuestions: [
      { question: "Horizontal symmetry letter:", options: ["C", "A", "F", "G"], correctAnswer: "C" },
      { question: "Top-bottom mirror letter:", options: ["C", "R", "L", "P"], correctAnswer: "C" }
    ]
  },
  {
    id: 7, difficulty: "easy", conceptTag: "circle_symmetry", misconceptionTag: "finite_assumption",
    question: "How many lines of symmetry does a circle have?",
    options: ["0", "2", "Infinite", "4"],
    correctAnswer: "Infinite",
    hint: "Think about every possible diameter you can draw through the center.",
    feedbackWrong: "A circle is perfectly round — every diameter is a line of symmetry, so there are unlimited lines.",
    remedialContent: "A circle has infinite lines of symmetry because every diameter (any line through the center) divides it into two equal halves. No matter what direction you draw a diameter, both sides match perfectly.",
    explanation: "Every diameter is a symmetry line — so there are infinite lines.",
    remedialQuestions: [
      { question: "Circle symmetry count:", options: ["Infinite", "2", "4", "0"], correctAnswer: "Infinite" },
      { question: "Any diameter of a circle is:", options: ["Symmetry line", "Side", "Angle", "Edge"], correctAnswer: "Symmetry line" }
    ]
  },
  {
    id: 8, difficulty: "easy", conceptTag: "triangle_symmetry", misconceptionTag: "triangle_confusion",
    question: "Which triangle has exactly ONE line of symmetry?",
    options: ["Scalene", "Isosceles", "Right angled", "Obtuse"],
    correctAnswer: "Isosceles",
    hint: "Think about which triangle has exactly two equal sides.",
    feedbackWrong: "The number of equal sides determines symmetry. Which triangle has exactly 2 equal sides?",
    remedialContent: "An isosceles triangle has exactly two equal sides. The line of symmetry goes from the vertex between the two equal sides to the midpoint of the base. This gives it exactly 1 line of symmetry.",
    explanation: "One line through the vertex of equal sides divides it equally.",
    remedialQuestions: [
      { question: "One symmetry triangle:", options: ["Isosceles", "Scalene", "Right", "Obtuse"], correctAnswer: "Isosceles" },
      { question: "Triangle symmetric exactly once:", options: ["Isosceles", "Equilateral", "Scalene", "Right"], correctAnswer: "Isosceles" }
    ]
  },
  {
    id: 9, difficulty: "easy", conceptTag: "regular_polygon", misconceptionTag: "partial_definition",
    question: "A regular polygon means:",
    options: ["All sides equal", "All angles equal", "Both", "None"],
    correctAnswer: "Both",
    hint: "Regular means uniform — both sides AND angles must be equal.",
    feedbackWrong: "A regular polygon requires BOTH equal sides AND equal angles.",
    remedialContent: "A regular polygon has all sides of the same length AND all interior angles of the same measure. Both conditions must be true together. For example, a regular hexagon has 6 equal sides and 6 equal angles of 120° each.",
    explanation: "Regular polygon: equal sides AND equal angles — both required.",
    remedialQuestions: [
      { question: "Regular means:", options: ["Both equal", "Only sides", "Only angles", "None"], correctAnswer: "Both equal" },
      { question: "Uniform polygon has:", options: ["Equal sides & angles", "Only sides equal", "Only angles equal", "Neither"], correctAnswer: "Equal sides & angles" }
    ]
  },
  {
    id: 10, difficulty: "easy", conceptTag: "equilateral_triangle", misconceptionTag: "underestimating_symmetry",
    question: "How many lines of symmetry does an equilateral triangle have?",
    options: ["1", "2", "3", "4"],
    correctAnswer: "3",
    hint: "Draw a line from each vertex to the midpoint of the opposite side.",
    feedbackWrong: "An equilateral triangle has more than 1 line — one from each of its 3 vertices.",
    remedialContent: "An equilateral triangle has 3 lines of symmetry. Each line goes from one vertex to the midpoint of the opposite side. Since all three sides are equal, all three such lines are valid lines of symmetry.",
    explanation: "Each vertex gives one symmetry line — 3 vertices = 3 lines.",
    remedialQuestions: [
      { question: "Equilateral triangle symmetry:", options: ["3", "2", "1", "4"], correctAnswer: "3" },
      { question: "Equal triangle folds equally:", options: ["3", "2", "1", "4"], correctAnswer: "3" }
    ]
  },
  {
    id: 11, difficulty: "medium", conceptTag: "polygon_rule", misconceptionTag: "rule_not_applied",
    question: "How many lines of symmetry does a regular pentagon have?",
    options: ["3", "4", "5", "6"],
    correctAnswer: "5",
    hint: "Key rule: for a regular polygon, symmetry lines = number of sides.",
    feedbackWrong: "Apply the rule: symmetry lines = number of sides. A pentagon has 5 sides.",
    remedialContent: "For any regular polygon, the number of lines of symmetry equals the number of sides. A regular pentagon has 5 sides, so it has 5 lines of symmetry — one from each vertex to the midpoint of the opposite side.",
    explanation: "Symmetry lines = number of sides → pentagon has 5.",
    remedialQuestions: [
      { question: "Pentagon symmetry lines:", options: ["5", "4", "3", "6"], correctAnswer: "5" },
      { question: "5 sides → how many symmetry lines?", options: ["5", "4", "3", "6"], correctAnswer: "5" }
    ]
  },
  {
    id: 12, difficulty: "medium", conceptTag: "polygon_rule", misconceptionTag: "count_error",
    question: "How many lines of symmetry does a regular hexagon have?",
    options: ["3", "4", "6", "5"],
    correctAnswer: "6",
    hint: "Use the n-sides rule for regular polygons.",
    feedbackWrong: "Use the rule: symmetry lines = number of sides. A hexagon has 6 sides.",
    remedialContent: "A regular hexagon has 6 sides and therefore 6 lines of symmetry: 3 connecting opposite vertices, and 3 connecting midpoints of opposite sides.",
    explanation: "6 sides → 6 symmetry lines.",
    remedialQuestions: [
      { question: "Hexagon symmetry lines:", options: ["6", "5", "4", "3"], correctAnswer: "6" },
      { question: "6-sided shape symmetry count:", options: ["6", "4", "5", "3"], correctAnswer: "6" }
    ]
  },
  {
    id: 13, difficulty: "medium", conceptTag: "letter_both_symmetry", misconceptionTag: "partial_symmetry",
    question: "Which letter has BOTH horizontal and vertical symmetry?",
    options: ["H", "F", "L", "P"],
    correctAnswer: "H",
    hint: "Check both directions — left-right AND top-bottom.",
    feedbackWrong: "Very few letters have symmetry in both directions. Try checking each option both ways.",
    remedialContent: "The letter H has both vertical symmetry (left-right mirror) and horizontal symmetry (top-bottom mirror). When you fold it either way, both halves overlap perfectly.",
    explanation: "H is symmetric in both vertical and horizontal directions.",
    remedialQuestions: [
      { question: "Double symmetry letter:", options: ["H", "F", "L", "P"], correctAnswer: "H" },
      { question: "Both mirror directions letter:", options: ["H", "A", "C", "F"], correctAnswer: "H" }
    ]
  },
  {
    id: 14, difficulty: "medium", conceptTag: "shape_comparison", misconceptionTag: "square_rectangle_confusion",
    question: "Which shape has exactly TWO lines of symmetry?",
    options: ["Square", "Rectangle", "Equilateral triangle", "Circle"],
    correctAnswer: "Rectangle",
    hint: "A square has 4, a circle has infinite — which has exactly 2?",
    feedbackWrong: "A square has 4 lines, a circle has infinite. A rectangle has only 2: vertical and horizontal midlines.",
    remedialContent: "A rectangle (that is not a square) has exactly 2 lines of symmetry: one vertical midline and one horizontal midline. Its diagonals do NOT count as lines of symmetry.",
    explanation: "Only vertical & horizontal midlines work for a rectangle.",
    remedialQuestions: [
      { question: "Shape with exactly 2 symmetry lines:", options: ["Rectangle", "Square", "Circle", "Triangle"], correctAnswer: "Rectangle" },
      { question: "Exactly 2 folds of symmetry:", options: ["Rectangle", "Square", "Circle", "Triangle"], correctAnswer: "Rectangle" }
    ]
  },
  {
    id: 15, difficulty: "medium", conceptTag: "no_symmetry_quadrilateral", misconceptionTag: "all_quads_symmetric",
    question: "Which of these shapes has NO line of symmetry?",
    options: ["Parallelogram", "Square", "Circle", "Equilateral triangle"],
    correctAnswer: "Parallelogram",
    hint: "Try folding a parallelogram — do the halves ever overlap?",
    feedbackWrong: "Not all quadrilaterals are symmetric. A parallelogram cannot be folded to give equal halves.",
    remedialContent: "A parallelogram has no lines of symmetry. Even though opposite sides are equal and parallel, no straight line can fold it so both halves overlap.",
    explanation: "No line divides a parallelogram into two equal mirror halves.",
    remedialQuestions: [
      { question: "No symmetry quadrilateral:", options: ["Parallelogram", "Square", "Rectangle", "Kite"], correctAnswer: "Parallelogram" },
      { question: "Zero symmetry shape:", options: ["Parallelogram", "Circle", "Square", "Triangle"], correctAnswer: "Parallelogram" }
    ]
  },
  {
    id: 16, difficulty: "medium", conceptTag: "symmetry_definition", misconceptionTag: "reflection_confusion",
    question: "A shape that looks the same after reflection is called:",
    options: ["Symmetric", "Rotational", "Irregular", "Parallel"],
    correctAnswer: "Symmetric",
    hint: "Think about a mirror reflection — what do we call a shape that matches its reflection?",
    feedbackWrong: "When a shape's reflection looks identical, we call it symmetric.",
    remedialContent: "A symmetric shape looks the same when reflected in a mirror placed along its line of symmetry. The two halves are identical mirror images of each other.",
    explanation: "Reflection gives an identical image — so the shape is symmetric.",
    remedialQuestions: [
      { question: "A shape identical after mirror reflection is:", options: ["Symmetric", "Irregular", "Parallel", "Random"], correctAnswer: "Symmetric" },
      { question: "Reflection gives:", options: ["Same shape", "Different shape", "Rotated shape", "Scaled shape"], correctAnswer: "Same shape" }
    ]
  },
  {
    id: 17, difficulty: "medium", conceptTag: "digit_symmetry", misconceptionTag: "digit_assumption",
    question: "Which digit has vertical symmetry?",
    options: ["0", "2", "3", "5"],
    correctAnswer: "0",
    hint: "Which digit looks the same when you flip it left-to-right?",
    feedbackWrong: "Check each digit carefully — which one has equal left and right halves?",
    remedialContent: "The digit 0 has vertical symmetry. Its left half is a mirror image of its right half. Digits like 2, 3, and 5 are not symmetric vertically.",
    explanation: "0 is symmetric vertically — left and right halves match.",
    remedialQuestions: [
      { question: "Vertical symmetry digit:", options: ["0", "2", "3", "5"], correctAnswer: "0" },
      { question: "Mirror left-right digit:", options: ["0", "3", "2", "5"], correctAnswer: "0" }
    ]
  },
  {
    id: 18, difficulty: "medium", conceptTag: "rhombus_symmetry", misconceptionTag: "side_vs_diagonal",
    question: "How many lines of symmetry does a rhombus have?",
    options: ["1", "2", "3", "4"],
    correctAnswer: "2",
    hint: "Think about the diagonals of a rhombus.",
    feedbackWrong: "A rhombus has 2 lines of symmetry — both are along its diagonals.",
    remedialContent: "A rhombus has 2 lines of symmetry, both along its diagonals. Each diagonal divides the rhombus into two equal triangles. Note: the midlines (connecting midpoints of opposite sides) do NOT work for a rhombus.",
    explanation: "Both diagonals of a rhombus are lines of symmetry.",
    remedialQuestions: [
      { question: "Rhombus symmetry count:", options: ["2", "1", "3", "4"], correctAnswer: "2" },
      { question: "Rhombus symmetry lines:", options: ["2", "1", "3", "4"], correctAnswer: "2" }
    ]
  },
  {
    id: 19, difficulty: "medium", conceptTag: "max_symmetry", misconceptionTag: "finite_vs_infinite",
    question: "Which of these shapes has the MAXIMUM number of symmetry lines?",
    options: ["Square", "Triangle", "Circle", "Rectangle"],
    correctAnswer: "Circle",
    hint: "Which shape has unlimited symmetry lines?",
    feedbackWrong: "A circle has infinite symmetry lines — more than any finite shape.",
    remedialContent: "A circle has infinite lines of symmetry because every diameter is a line of symmetry. A square has 4, an equilateral triangle has 3, a rectangle has 2. The circle exceeds them all.",
    explanation: "Circle has infinite symmetry — more than any polygon.",
    remedialQuestions: [
      { question: "Shape with most symmetry lines:", options: ["Circle", "Square", "Rectangle", "Triangle"], correctAnswer: "Circle" },
      { question: "Maximum symmetry lines:", options: ["Circle", "Square", "Rectangle", "Triangle"], correctAnswer: "Circle" }
    ]
  },
  {
    id: 20, difficulty: "medium", conceptTag: "letter_horizontal_symmetry", misconceptionTag: "font_variation",
    question: "Which letter has ONLY horizontal symmetry?",
    options: ["B", "A", "H", "M"],
    correctAnswer: "B",
    hint: "A horizontal line of symmetry means top and bottom halves match — but left-right does NOT.",
    feedbackWrong: "Check carefully — B has only horizontal symmetry (top/bottom match). H has both types, A has only vertical.",
    remedialContent: "The letter B has only horizontal symmetry. Its top half mirrors its bottom half. However, its left and right halves do NOT mirror each other, so it has no vertical symmetry.",
    explanation: "B has only horizontal symmetry — top and bottom match.",
    remedialQuestions: [
      { question: "Only horizontal symmetry letter:", options: ["B", "A", "H", "M"], correctAnswer: "B" },
      { question: "Top-bottom symmetry only:", options: ["B", "A", "H", "M"], correctAnswer: "B" }
    ]
  },
  {
    id: 21, difficulty: "hard", conceptTag: "polygon_rule", misconceptionTag: "rule_ignore",
    question: "How many lines of symmetry does a regular octagon have?",
    options: ["4", "6", "8", "10"],
    correctAnswer: "8",
    hint: "Apply the rule: symmetry lines = number of sides.",
    feedbackWrong: "For a regular octagon (8 sides): symmetry lines = 8.",
    remedialContent: "For any regular polygon, symmetry lines = number of sides. A regular octagon has 8 sides, so it has 8 lines of symmetry: 4 connecting opposite vertices and 4 connecting midpoints of opposite sides.",
    explanation: "8 sides → 8 symmetry lines.",
    remedialQuestions: [
      { question: "Octagon symmetry lines:", options: ["8", "6", "4", "10"], correctAnswer: "8" },
      { question: "8-sided shape symmetry:", options: ["8", "6", "4", "10"], correctAnswer: "8" }
    ]
  },
  {
    id: 22, difficulty: "hard", conceptTag: "shape_hierarchy", misconceptionTag: "rectangle_square_confusion",
    question: "Which statement is TRUE?",
    options: ["All rectangles are squares", "All squares are rectangles", "All triangles are symmetric", "No square is symmetric"],
    correctAnswer: "All squares are rectangles",
    hint: "Think about the properties — a square has all the properties of a rectangle plus more.",
    feedbackWrong: "A square satisfies all the properties of a rectangle, making it a special type of rectangle.",
    remedialContent: "A square has all four right angles and all sides equal. A rectangle has all four right angles but not necessarily equal sides. Since a square satisfies all rectangle properties, every square IS a rectangle — but not every rectangle is a square.",
    explanation: "A square satisfies all rectangle properties, so it is a rectangle.",
    remedialQuestions: [
      { question: "True statement:", options: ["All squares are rectangles", "All rectangles squares", "None", "All triangles symmetric"], correctAnswer: "All squares are rectangles" },
      { question: "A square is a type of:", options: ["Rectangle", "Circle", "Triangle", "Pentagon"], correctAnswer: "Rectangle" }
    ]
  },
  {
    id: 23, difficulty: "hard", conceptTag: "kite_symmetry", misconceptionTag: "diagonal_confusion",
    question: "Which quadrilateral has exactly ONE line of symmetry?",
    options: ["Kite", "Square", "Rectangle", "Parallelogram"],
    correctAnswer: "Kite",
    hint: "One diagonal of this shape is a line of symmetry.",
    feedbackWrong: "A kite has only one diagonal that acts as a line of symmetry.",
    remedialContent: "A kite has exactly 1 line of symmetry. One of its diagonals (the one connecting the vertices between unequal sides) divides it into two equal halves. The other diagonal does not create equal halves.",
    explanation: "One diagonal of a kite divides it equally → 1 line of symmetry.",
    remedialQuestions: [
      { question: "Quadrilateral with 1 symmetry line:", options: ["Kite", "Square", "Rectangle", "Parallelogram"], correctAnswer: "Kite" },
      { question: "Single symmetry quadrilateral:", options: ["Kite", "Square", "Rectangle", "Circle"], correctAnswer: "Kite" }
    ]
  },
  {
    id: 24, difficulty: "hard", conceptTag: "letter_diagonal", misconceptionTag: "rare_symmetry",
    question: "Which letter has diagonal symmetry?",
    options: ["N", "A", "H", "M"],
    correctAnswer: "N",
    hint: "Diagonal symmetry means the shape maps onto itself along a diagonal fold.",
    feedbackWrong: "Very few letters have diagonal symmetry. The letter N looks the same when rotated or reflected diagonally.",
    remedialContent: "The letter N has diagonal symmetry (also called rotational symmetry of order 2). It looks the same when rotated 180°. Note: A, H, and M have vertical/horizontal symmetry but not diagonal symmetry.",
    explanation: "N can be symmetric diagonally (looks same after 180° rotation).",
    remedialQuestions: [
      { question: "Diagonal symmetry letter:", options: ["N", "A", "H", "M"], correctAnswer: "N" },
      { question: "Diagonal mirror works for:", options: ["N", "A", "H", "M"], correctAnswer: "N" }
    ]
  },
  {
    id: 25, difficulty: "hard", conceptTag: "triangle_symmetry", misconceptionTag: "triangle_confusion",
    question: "Which shape has exactly 3 lines of symmetry?",
    options: ["Square", "Equilateral triangle", "Rectangle", "Pentagon"],
    correctAnswer: "Equilateral triangle",
    hint: "Use the rule: regular polygon symmetry lines = number of sides.",
    feedbackWrong: "An equilateral triangle has 3 sides and therefore 3 lines of symmetry.",
    remedialContent: "An equilateral triangle has exactly 3 lines of symmetry, one from each vertex to the midpoint of the opposite side. Square has 4, rectangle has 2, pentagon has 5.",
    explanation: "Equilateral triangle: 3 sides → 3 lines of symmetry.",
    remedialQuestions: [
      { question: "Shape with 3 symmetry lines:", options: ["Equilateral triangle", "Square", "Rectangle", "Pentagon"], correctAnswer: "Equilateral triangle" },
      { question: "Triangle symmetry lines:", options: ["3", "2", "1", "4"], correctAnswer: "3" }
    ]
  },
  {
    id: 26, difficulty: "hard", conceptTag: "symmetry_degree", misconceptionTag: "terminology_confusion",
    question: "A figure that has more than one line of symmetry is called:",
    options: ["Highly symmetric", "Irregular", "Asymmetric", "Parallel"],
    correctAnswer: "Highly symmetric",
    hint: "More lines of symmetry means greater symmetry.",
    feedbackWrong: "When a figure has multiple lines of symmetry, we say it is highly symmetric.",
    remedialContent: "When a figure has more than one line of symmetry, it is described as highly symmetric. For example, a square (4 lines) is more symmetric than a rectangle (2 lines). A circle (infinite lines) is the most symmetric flat shape.",
    explanation: "More lines = higher symmetry = highly symmetric.",
    remedialQuestions: [
      { question: "Shape with many symmetry lines is:", options: ["Highly symmetric", "Irregular", "Asymmetric", "Parallel"], correctAnswer: "Highly symmetric" },
      { question: "Multiple symmetry lines means:", options: ["Highly symmetric", "Irregular", "Asymmetric", "Parallel"], correctAnswer: "Highly symmetric" }
    ]
  },
  {
    id: 27, difficulty: "hard", conceptTag: "polygon_rule", misconceptionTag: "rule_error",
    question: "How many symmetry lines does a regular decagon have?",
    options: ["8", "9", "10", "12"],
    correctAnswer: "10",
    hint: "A decagon has 10 sides. Apply the rule.",
    feedbackWrong: "Decagon = 10 sides → 10 symmetry lines.",
    remedialContent: "A regular decagon has 10 sides. By the rule (symmetry lines = number of sides), it has 10 lines of symmetry: 5 connecting opposite vertices and 5 connecting midpoints of opposite sides.",
    explanation: "10 sides → 10 symmetry lines.",
    remedialQuestions: [
      { question: "Decagon symmetry lines:", options: ["10", "8", "9", "12"], correctAnswer: "10" },
      { question: "10-sided shape symmetry:", options: ["10", "8", "9", "12"], correctAnswer: "10" }
    ]
  },
  {
    id: 28, difficulty: "hard", conceptTag: "square_symmetry", misconceptionTag: "shape_confusion",
    question: "Which of the following shapes has exactly FOUR lines of symmetry?",
    options: ["Square", "Rectangle", "Pentagon", "Triangle"],
    correctAnswer: "Square",
    hint: "Which shape has 4 lines — 2 midlines and 2 diagonals?",
    feedbackWrong: "Only a square has exactly 4 lines: vertical, horizontal, and 2 diagonals.",
    remedialContent: "A square has exactly 4 lines of symmetry: the vertical midline, the horizontal midline, and the two diagonals. Rectangle has 2, pentagon has 5, equilateral triangle has 3.",
    explanation: "Vertical, horizontal, and 2 diagonals = 4 lines for a square.",
    remedialQuestions: [
      { question: "Shape with exactly 4 symmetry lines:", options: ["Square", "Rectangle", "Triangle", "Pentagon"], correctAnswer: "Square" },
      { question: "Which has 4 lines of symmetry:", options: ["Square", "Rectangle", "Triangle", "Pentagon"], correctAnswer: "Square" }
    ]
  },
  {
    id: 29, difficulty: "hard", conceptTag: "digit_symmetry", misconceptionTag: "dual_symmetry_confusion",
    question: "Which digit has BOTH vertical AND horizontal symmetry?",
    options: ["0", "1", "3", "5"],
    correctAnswer: "0",
    hint: "This digit must have both left-right AND top-bottom mirror symmetry.",
    feedbackWrong: "Only the digit 0 is symmetric both vertically and horizontally.",
    remedialContent: "The digit 0 (zero) has both vertical symmetry (left half mirrors right half) and horizontal symmetry (top half mirrors bottom half). Digit 1 has only vertical symmetry, while 3 and 5 have neither.",
    explanation: "0 is symmetric in both vertical and horizontal directions.",
    remedialQuestions: [
      { question: "Digit with both symmetries:", options: ["0", "1", "3", "5"], correctAnswer: "0" },
      { question: "Vertical + horizontal symmetry digit:", options: ["0", "1", "3", "5"], correctAnswer: "0" }
    ]
  },
  {
    id: 30, difficulty: "hard", conceptTag: "symmetry_evaluation", misconceptionTag: "rectangle_error",
    question: "Which statement about symmetry is FALSE?",
    options: ["Circle has infinite symmetry lines", "Square has 4 symmetry lines", "Rectangle has 4 symmetry lines", "Equilateral triangle has 3 symmetry lines"],
    correctAnswer: "Rectangle has 4 symmetry lines",
    hint: "A rectangle is NOT a square — check how many lines it actually has.",
    feedbackWrong: "A rectangle has only 2 lines of symmetry — not 4. The diagonals of a rectangle don't work.",
    remedialContent: "A rectangle has only 2 lines of symmetry (vertical and horizontal midlines). Its diagonals are NOT lines of symmetry. The statement 'Rectangle has 4 symmetry lines' is false — that describes a square.",
    explanation: "Rectangle has only 2 lines — not 4. The statement is false.",
    remedialQuestions: [
      { question: "False statement:", options: ["Rectangle has 4 lines", "Circle infinite", "Square 4 lines", "Triangle 3 lines"], correctAnswer: "Rectangle has 4 lines" },
      { question: "Wrong symmetry statement:", options: ["Rectangle 4 lines", "Square 4 lines", "Circle infinite", "Triangle 3 lines"], correctAnswer: "Rectangle 4 lines" }
    ]
  },
  {
    id: 31, difficulty: "medium", conceptTag: "polygon_rule", misconceptionTag: "rule_confusion",
    question: "Which polygon has 7 symmetry lines?",
    options: ["Heptagon", "Hexagon", "Pentagon", "Octagon"],
    correctAnswer: "Heptagon",
    hint: "Match the number of sides to the number of symmetry lines.",
    feedbackWrong: "A polygon with 7 symmetry lines has 7 sides — that is a heptagon.",
    remedialContent: "A regular heptagon has 7 sides and therefore 7 lines of symmetry. Pentagon = 5 sides = 5 lines. Hexagon = 6 sides = 6 lines. Octagon = 8 sides = 8 lines.",
    explanation: "7 sides → 7 symmetry lines → heptagon.",
    remedialQuestions: [
      { question: "Shape with 7 symmetry lines:", options: ["Heptagon", "Hexagon", "Pentagon", "Octagon"], correctAnswer: "Heptagon" },
      { question: "7 sides → symmetry count:", options: ["7", "6", "5", "8"], correctAnswer: "7" }
    ]
  },
  {
    id: 32, difficulty: "medium", conceptTag: "real_shape_symmetry", misconceptionTag: "overgeneralization",
    question: "A heart shape usually has how many lines of symmetry?",
    options: ["0", "1", "2", "4"],
    correctAnswer: "1",
    hint: "Think about the vertical axis of a heart.",
    feedbackWrong: "A heart has only one line of symmetry — the vertical one.",
    remedialContent: "A heart shape has exactly 1 line of symmetry: the vertical line down its center. The left half is a mirror of the right half. There is no horizontal line of symmetry for a heart.",
    explanation: "Heart is symmetric vertically — 1 line.",
    remedialQuestions: [
      { question: "Heart symmetry lines:", options: ["1", "0", "2", "4"], correctAnswer: "1" },
      { question: "Heart folds in how many ways?", options: ["1", "2", "0", "4"], correctAnswer: "1" }
    ]
  },
  {
    id: 33, difficulty: "medium", conceptTag: "diagonal_symmetry", misconceptionTag: "rectangle_confusion",
    question: "Which shape has symmetry along BOTH diagonals?",
    options: ["Square", "Rectangle", "Parallelogram", "Trapezium"],
    correctAnswer: "Square",
    hint: "For which shape are both diagonals lines of symmetry?",
    feedbackWrong: "Only a square has both diagonals as lines of symmetry. A rectangle's diagonals don't work.",
    remedialContent: "A square has symmetry along both diagonals — each diagonal divides the square into two equal right triangles. A rectangle's diagonals do NOT create equal halves because the corners don't match up.",
    explanation: "Both diagonals divide the square equally — only a square has this.",
    remedialQuestions: [
      { question: "Shape with both diagonals as symmetry lines:", options: ["Square", "Rectangle", "Parallelogram", "Trapezium"], correctAnswer: "Square" },
      { question: "Both diagonals symmetric in:", options: ["Square", "Rectangle", "Parallelogram", "Trapezium"], correctAnswer: "Square" }
    ]
  },
  {
    id: 34, difficulty: "medium", conceptTag: "asymmetry", misconceptionTag: "shape_confusion",
    question: "Which of these shapes is ASYMMETRIC?",
    options: ["Circle", "Square", "Scalene triangle", "Rectangle"],
    correctAnswer: "Scalene triangle",
    hint: "Asymmetric means no lines of symmetry at all.",
    feedbackWrong: "An asymmetric shape has no line of symmetry. Which of these has all unequal sides?",
    remedialContent: "An asymmetric shape has zero lines of symmetry. A scalene triangle has all three sides different, so no fold line creates equal halves. Circle, square, and rectangle all have at least one line of symmetry.",
    explanation: "Scalene triangle: all sides unequal → no symmetry → asymmetric.",
    remedialQuestions: [
      { question: "Asymmetric shape:", options: ["Scalene triangle", "Square", "Circle", "Rectangle"], correctAnswer: "Scalene triangle" },
      { question: "Zero symmetry lines:", options: ["Scalene triangle", "Square", "Circle", "Rectangle"], correctAnswer: "Scalene triangle" }
    ]
  },
  {
    id: 35, difficulty: "hard", conceptTag: "polygon_rule", misconceptionTag: "rule_not_applied",
    question: "If a regular polygon has 12 sides, how many symmetry lines will it have?",
    options: ["6", "8", "10", "12"],
    correctAnswer: "12",
    hint: "Use the rule: symmetry lines = number of sides.",
    feedbackWrong: "For 12 sides → 12 symmetry lines.",
    remedialContent: "For any regular polygon, symmetry lines = number of sides. A 12-sided regular polygon (dodecagon) has 12 lines of symmetry: 6 through opposite vertices and 6 through midpoints of opposite sides.",
    explanation: "12 sides → 12 symmetry lines.",
    remedialQuestions: [
      { question: "12-sided regular polygon symmetry:", options: ["12", "10", "8", "6"], correctAnswer: "12" },
      { question: "Dodecagon symmetry lines:", options: ["12", "10", "8", "6"], correctAnswer: "12" }
    ]
  },
  {
    id: 36, difficulty: "hard", conceptTag: "symmetry_definition", misconceptionTag: "property_confusion",
    question: "Which property ALWAYS holds for a line of symmetry?",
    options: ["It divides a figure into mirror halves", "It divides area unequally", "It increases number of sides", "It changes the shape"],
    correctAnswer: "It divides a figure into mirror halves",
    hint: "Think about what makes a line a line of symmetry.",
    feedbackWrong: "The defining property: a line of symmetry always creates two identical mirror halves.",
    remedialContent: "A line of symmetry always divides a figure into two parts that are exact mirror images of each other. When you fold along this line, the two halves coincide perfectly. It never changes the shape, area, or number of sides.",
    explanation: "Symmetry always creates identical mirror halves — that is its definition.",
    remedialQuestions: [
      { question: "A symmetry line always creates:", options: ["Mirror halves", "Different halves", "More angles", "More sides"], correctAnswer: "Mirror halves" },
      { question: "Main property of a line of symmetry:", options: ["Mirror image", "Rotation", "Scaling", "Translation"], correctAnswer: "Mirror image" }
    ]
  }
];

export const modules: Module[] = [
  {
    id: "module1",
    title: "Line of Symmetry",
    description: "Learn what a line of symmetry is and identify it in shapes, letters, and everyday figures.",
    unit: "Unit 1 — §14.1",
    // Q1–Q8: core line symmetry; Q16: symmetric definition; Q32: heart; Q34: asymmetric; Q36: always property
    questions: allQuestions.filter(q => [1, 2, 3, 4, 5, 6, 7, 8, 16, 32, 34, 36].includes(q.id))
  },
  {
    id: "module2",
    title: "Lines of Symmetry for Regular Polygons",
    description: "Discover the rule linking a regular polygon's sides to its lines of symmetry, and apply it.",
    unit: "Unit 2 — §14.2",
    // Q9: regular polygon def; Q10: equilateral; Q11–Q12: pentagon/hexagon; Q21: octagon;
    // Q25: 3-line shape; Q26: highly symmetric; Q27: decagon; Q31: heptagon; Q35: 12-sided
    questions: allQuestions.filter(q => [9, 10, 11, 12, 21, 25, 26, 27, 31, 35].includes(q.id))
  },
  {
    id: "module3",
    title: "Rotational Symmetry",
    description: "Explore symmetry in special shapes, letters, and digits — including rhombus, kite, and digits.",
    unit: "Unit 3 — §14.3",
    // Q13: H (both), Q14: rect 2 lines, Q15: parallelogram, Q17: digit 0, Q18: rhombus,
    // Q19: max sym, Q20: letter B, Q23: kite, Q24: letter N, Q33: diagonal sym
    questions: allQuestions.filter(q => [13, 14, 15, 17, 18, 19, 20, 23, 24, 33].includes(q.id))
  },
  {
    id: "module4",
    title: "Line & Rotational Symmetry Combined",
    description: "Integrate everything — evaluate statements, compare shapes, and master multi-property symmetry.",
    unit: "Unit 4 — §14.4",
    // Q22: square is rectangle, Q28: 4 lines = square, Q29: digit 0 both, Q30: false statement
    questions: allQuestions.filter(q => [22, 28, 29, 30].includes(q.id))
  }
];

export { allQuestions };
