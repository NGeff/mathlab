require('dotenv').config();
const mongoose = require('mongoose');
const Subject = require('../models/Subject');
const connectDB = require('../config/database');
const slugify = require('slugify');

const subjects = [
  {
    name: 'Arithmetic',
    description: 'Foundation of mathematics covering basic operations with numbers including addition, subtraction, multiplication, division, fractions, decimals, and percentages.',
    category: 'Arithmetic',
    icon: 'calculator',
    color: '#10b981',
    order: 1,
    difficulty: 'beginner',
    isFeatured: true,
    topics: [
      { name: 'Addition & Subtraction', description: 'Basic operations with whole numbers', order: 1 },
      { name: 'Multiplication & Division', description: 'Multiplying and dividing numbers', order: 2 },
      { name: 'Fractions', description: 'Working with parts of whole numbers', order: 3 },
      { name: 'Decimals', description: 'Numbers with decimal points', order: 4 },
      { name: 'Percentages', description: 'Parts per hundred', order: 5 },
      { name: 'Order of Operations', description: 'PEMDAS/BODMAS rules', order: 6 },
    ],
  },
  {
    name: 'Algebra',
    description: 'Study of mathematical symbols and rules for manipulating these symbols. Includes variables, expressions, equations, inequalities, and functions.',
    category: 'Algebra',
    icon: 'variable',
    color: '#6366f1',
    order: 2,
    difficulty: 'intermediate',
    isFeatured: true,
    topics: [
      { name: 'Variables & Expressions', description: 'Introduction to algebraic notation', order: 1 },
      { name: 'Linear Equations', description: 'Solving first-degree equations', order: 2 },
      { name: 'Inequalities', description: 'Working with greater than and less than', order: 3 },
      { name: 'Systems of Equations', description: 'Solving multiple equations simultaneously', order: 4 },
      { name: 'Polynomials', description: 'Expressions with multiple terms', order: 5 },
      { name: 'Factoring', description: 'Breaking down expressions into factors', order: 6 },
      { name: 'Quadratic Equations', description: 'Second-degree polynomial equations', order: 7 },
    ],
  },
  {
    name: 'Geometry',
    description: 'Study of shapes, sizes, positions, angles, and dimensions of objects. Includes points, lines, planes, angles, triangles, polygons, circles, and 3D shapes.',
    category: 'Geometry',
    icon: 'triangle',
    color: '#f59e0b',
    order: 3,
    difficulty: 'intermediate',
    isFeatured: true,
    topics: [
      { name: 'Points, Lines & Planes', description: 'Basic geometric elements', order: 1 },
      { name: 'Angles', description: 'Measuring and classifying angles', order: 2 },
      { name: 'Triangles', description: 'Three-sided polygons and their properties', order: 3 },
      { name: 'Quadrilaterals', description: 'Four-sided polygons', order: 4 },
      { name: 'Circles', description: 'Properties of circles and arcs', order: 5 },
      { name: 'Area & Perimeter', description: 'Measuring 2D shapes', order: 6 },
      { name: 'Volume & Surface Area', description: 'Measuring 3D shapes', order: 7 },
      { name: 'Transformations', description: 'Translations, rotations, reflections', order: 8 },
    ],
  },
  {
    name: 'Trigonometry',
    description: 'Study of relationships between angles and sides of triangles. Essential for physics, engineering, and many real-world applications.',
    category: 'Trigonometry',
    icon: 'waves',
    color: '#ec4899',
    order: 4,
    difficulty: 'intermediate',
    isFeatured: true,
    topics: [
      { name: 'Right Triangle Trigonometry', description: 'Sine, cosine, tangent basics', order: 1 },
      { name: 'Unit Circle', description: 'Circular approach to trig functions', order: 2 },
      { name: 'Trigonometric Functions', description: 'Graphs and properties', order: 3 },
      { name: 'Inverse Trig Functions', description: 'Arcsin, arccos, arctan', order: 4 },
      { name: 'Trigonometric Identities', description: 'Fundamental relationships', order: 5 },
      { name: 'Laws of Sines & Cosines', description: 'Solving non-right triangles', order: 6 },
    ],
  },
  {
    name: 'Statistics',
    description: 'Collection, analysis, interpretation, and presentation of data. Learn to understand and work with data sets, distributions, and statistical measures.',
    category: 'Statistics',
    icon: 'bar-chart-2',
    color: '#f97316',
    order: 5,
    difficulty: 'intermediate',
    isFeatured: true,
    topics: [
      { name: 'Data Collection', description: 'Surveys, sampling, experiments', order: 1 },
      { name: 'Descriptive Statistics', description: 'Mean, median, mode, range', order: 2 },
      { name: 'Data Visualization', description: 'Graphs, charts, histograms', order: 3 },
      { name: 'Probability Distributions', description: 'Normal, binomial distributions', order: 4 },
      { name: 'Hypothesis Testing', description: 'Statistical inference', order: 5 },
      { name: 'Correlation & Regression', description: 'Relationships between variables', order: 6 },
    ],
  },
  {
    name: 'Probability',
    description: 'Mathematical study of randomness and uncertainty. Understand how to calculate and interpret the likelihood of events.',
    category: 'Probability',
    icon: 'dice-5',
    color: '#8b5cf6',
    order: 6,
    difficulty: 'intermediate',
    topics: [
      { name: 'Basic Probability', description: 'Fundamental concepts and rules', order: 1 },
      { name: 'Counting Principles', description: 'Permutations and combinations', order: 2 },
      { name: 'Conditional Probability', description: 'Probability given conditions', order: 3 },
      { name: 'Independent Events', description: 'Events that dont affect each other', order: 4 },
      { name: 'Bayes Theorem', description: 'Updating probabilities', order: 5 },
      { name: 'Expected Value', description: 'Average outcomes', order: 6 },
    ],
  },
  {
    name: 'Calculus',
    description: 'Study of continuous change through derivatives and integrals. The foundation for physics, engineering, economics, and many sciences.',
    category: 'Calculus',
    icon: 'git-branch',
    color: '#0ea5e9',
    order: 7,
    difficulty: 'advanced',
    isFeatured: true,
    topics: [
      { name: 'Limits', description: 'Foundation of calculus', order: 1 },
      { name: 'Continuity', description: 'Continuous functions', order: 2 },
      { name: 'Derivatives', description: 'Rates of change', order: 3 },
      { name: 'Applications of Derivatives', description: 'Optimization, related rates', order: 4 },
      { name: 'Integrals', description: 'Accumulation and area', order: 5 },
      { name: 'Applications of Integrals', description: 'Area, volume, work', order: 6 },
      { name: 'Differential Equations', description: 'Equations with derivatives', order: 7 },
      { name: 'Series & Sequences', description: 'Infinite sums', order: 8 },
    ],
  },
  {
    name: 'Linear Algebra',
    description: 'Study of vectors, matrices, and linear transformations. Essential for computer graphics, machine learning, and data science.',
    category: 'Linear Algebra',
    icon: 'grid-3x3',
    color: '#64748b',
    order: 8,
    difficulty: 'advanced',
    topics: [
      { name: 'Vectors', description: 'Vectors and vector operations', order: 1 },
      { name: 'Vector Spaces', description: 'Abstract vector structures', order: 2 },
      { name: 'Matrices', description: 'Matrix operations and properties', order: 3 },
      { name: 'Systems of Linear Equations', description: 'Solving with matrices', order: 4 },
      { name: 'Determinants', description: 'Matrix determinants', order: 5 },
      { name: 'Eigenvalues & Eigenvectors', description: 'Special vectors and values', order: 6 },
      { name: 'Linear Transformations', description: 'Mapping between spaces', order: 7 },
    ],
  },
  {
    name: 'Number Theory',
    description: 'Study of integers and integer-valued functions. Explore prime numbers, divisibility, and the fundamental structure of numbers.',
    category: 'Number Theory',
    icon: 'hash',
    color: '#84cc16',
    order: 9,
    difficulty: 'advanced',
    topics: [
      { name: 'Divisibility', description: 'Division and remainders', order: 1 },
      { name: 'Prime Numbers', description: 'Fundamental building blocks', order: 2 },
      { name: 'GCD & LCM', description: 'Greatest common divisor and least common multiple', order: 3 },
      { name: 'Modular Arithmetic', description: 'Clock arithmetic', order: 4 },
      { name: 'Diophantine Equations', description: 'Integer solutions', order: 5 },
      { name: 'Cryptography Basics', description: 'Number theory in security', order: 6 },
    ],
  },
  {
    name: 'Discrete Mathematics',
    description: 'Mathematics of discrete structures including logic, sets, relations, graphs, and combinatorics. Foundation for computer science.',
    category: 'Discrete Mathematics',
    icon: 'binary',
    color: '#06b6d4',
    order: 10,
    difficulty: 'advanced',
    topics: [
      { name: 'Logic', description: 'Propositional and predicate logic', order: 1 },
      { name: 'Sets', description: 'Set theory and operations', order: 2 },
      { name: 'Relations', description: 'Binary relations and properties', order: 3 },
      { name: 'Functions', description: 'Discrete functions', order: 4 },
      { name: 'Graph Theory', description: 'Vertices, edges, paths', order: 5 },
      { name: 'Combinatorics', description: 'Counting techniques', order: 6 },
      { name: 'Recurrence Relations', description: 'Recursive definitions', order: 7 },
    ],
  },
  {
    name: 'Pre-Algebra',
    description: 'Bridge between arithmetic and algebra. Introduces basic algebraic concepts using numerical examples.',
    category: 'Algebra',
    icon: 'plus-minus',
    color: '#a855f7',
    order: 11,
    difficulty: 'beginner',
    topics: [
      { name: 'Integers', description: 'Positive and negative whole numbers', order: 1 },
      { name: 'Rational Numbers', description: 'Fractions and decimals', order: 2 },
      { name: 'Ratios & Proportions', description: 'Comparing quantities', order: 3 },
      { name: 'Basic Equations', description: 'Introduction to solving equations', order: 4 },
      { name: 'Coordinate Plane', description: 'Graphing points', order: 5 },
    ],
  },
  {
    name: 'Mathematical Logic',
    description: 'Formal study of reasoning and proof. Learn to construct and analyze mathematical arguments.',
    category: 'Logic',
    icon: 'brain',
    color: '#14b8a6',
    order: 12,
    difficulty: 'advanced',
    topics: [
      { name: 'Propositional Logic', description: 'Statements and connectives', order: 1 },
      { name: 'Truth Tables', description: 'Evaluating logical expressions', order: 2 },
      { name: 'Predicate Logic', description: 'Quantifiers and predicates', order: 3 },
      { name: 'Proof Techniques', description: 'Direct, indirect, contradiction', order: 4 },
      { name: 'Mathematical Induction', description: 'Proving infinite statements', order: 5 },
    ],
  },
];

// Gerar slugs automaticamente para todos os subjects
const subjectsWithSlugs = subjects.map(subject => ({
  ...subject,
  slug: slugify(subject.name, { lower: true, strict: true })
}));

const seedDatabase = async () => {
  try {
    await connectDB();
    console.log('📦 Connected to database');

    // Check if subjects already exist
    const existingCount = await Subject.countDocuments();
    if (existingCount > 0) {
      console.log(`⚠️  Found ${existingCount} existing subjects.`);
      
      // Limpar automaticamente em ambiente de produção/deploy
      if (process.env.NODE_ENV === 'production' || process.env.AUTO_SEED === 'true') {
        await Subject.deleteMany({});
        console.log('🗑️  Cleared existing subjects (auto mode)');
      } else {
        // Em desenvolvimento, perguntar
        const readline = require('readline');
        const rl = readline.createInterface({
          input: process.stdin,
          output: process.stdout,
        });

        const answer = await new Promise((resolve) => {
          rl.question('Do you want to replace them? (y/N): ', resolve);
        });
        rl.close();

        if (answer.toLowerCase() !== 'y') {
          console.log('❌ Seeding cancelled');
          process.exit(0);
        }

        await Subject.deleteMany({});
        console.log('🗑️  Cleared existing subjects');
      }
    }

    // Insert new subjects with slugs
    const result = await Subject.insertMany(subjectsWithSlugs);
    console.log(`✅ Successfully seeded ${result.length} subjects:`);
    result.forEach((s) => console.log(`   - ${s.name} (slug: ${s.slug}, ${s.topics.length} topics)`));

    console.log('\n🎉 Database seeding completed!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error.message);
    console.error('Full error:', error);
    process.exit(1);
  }
};

// Run if called directly
if (require.main === module) {
  seedDatabase();
}

module.exports = { subjects: subjectsWithSlugs, seedDatabase };