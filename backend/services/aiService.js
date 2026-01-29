const OpenAI = require('openai');

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || 'your-api-key-here'
});

/**
 * Generate AI-powered test question based on subject and difficulty
 * @param {string} subject - Subject name (e.g., 'Data Structures', 'Algorithms')
 * @param {string} difficulty - Difficulty level ('easy', 'medium', 'hard')
 * @param {string} type - Question type ('mcq' or 'coding')
 * @returns {Object} Generated question with options/test cases
 */
exports.generateAIQuestion = async (subject, difficulty, type = 'mcq') => {
  try {
    let prompt = '';
    
    if (type === 'mcq') {
      prompt = `Generate a ${difficulty} level multiple choice question about ${subject}.
      
Requirements:
- Question should test practical understanding
- Provide 4 options (A, B, C, D)
- Include one correct answer
- Make distractors plausible but clearly wrong for those who understand
- Focus on real-world applications when possible

Return ONLY a valid JSON object in this exact format:
{
  "question_text": "Your question here?",
  "options": {
    "A": "Option A text",
    "B": "Option B text",
    "C": "Option C text",
    "D": "Option D text"
  },
  "correct_answer": "A",
  "explanation": "Brief explanation why this is correct"
}`;
    } else {
      prompt = `Generate a ${difficulty} level coding problem about ${subject}.

Requirements:
- Clear problem statement
- Input/output format
- Constraints
- At least 2 test cases with expected outputs
- Realistic difficulty for ${difficulty} level

Return ONLY a valid JSON object in this exact format:
{
  "question_text": "Problem description here",
  "input_format": "Description of input",
  "output_format": "Description of output",
  "constraints": ["constraint1", "constraint2"],
  "test_cases": [
    {"input": "test input 1", "expected_output": "expected output 1"},
    {"input": "test input 2", "expected_output": "expected output 2"}
  ],
  "sample_solution": "Brief solution approach (not full code)"
}`;
    }

    const response = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [
        {
          role: 'system',
          content: 'You are an expert educator creating high-quality assessment questions. Always return valid JSON only, no additional text.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.7,
      max_tokens: 800
    });

    const content = response.choices[0].message.content.trim();
    
    // Remove markdown code blocks if present
    const jsonMatch = content.match(/```(?:json)?\s*([\s\S]*?)\s*```/) || content.match(/(\{[\s\S]*\})/);
    const jsonString = jsonMatch ? jsonMatch[1] : content;
    
    const questionData = JSON.parse(jsonString);
    
    return {
      success: true,
      question: questionData,
      ai_generated: true
    };
  } catch (error) {
    console.error('AI Question Generation Error:', error);
    return {
      success: false,
      error: error.message
    };
  }
};

/**
 * Evaluate coding answer using AI
 * @param {string} code - Student's code submission
 * @param {string} question - Original question text
 * @param {Array} testCases - Test cases to validate against
 * @returns {Object} Evaluation result with score and feedback
 */
exports.evaluateCodeWithAI = async (code, question, testCases) => {
  try {
    const prompt = `Evaluate this coding solution:

Question: ${question}

Student's Code:
\`\`\`
${code}
\`\`\`

Test Cases:
${JSON.stringify(testCases, null, 2)}

Evaluate based on:
1. Correctness - Does it solve the problem?
2. Code quality - Is it clean and readable?
3. Efficiency - Is the algorithm optimal?
4. Test case results - Does it pass all tests?

Return ONLY valid JSON in this format:
{
  "passes_tests": true/false,
  "score": 0-100,
  "feedback": "Detailed feedback on the solution",
  "strengths": ["strength1", "strength2"],
  "improvements": ["improvement1", "improvement2"],
  "time_complexity": "O(n)",
  "space_complexity": "O(1)"
}`;

    const response = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [
        {
          role: 'system',
          content: 'You are an expert code reviewer and computer science educator. Provide constructive, accurate evaluations. Return only valid JSON.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.3,
      max_tokens: 1000
    });

    const content = response.choices[0].message.content.trim();
    const jsonMatch = content.match(/```(?:json)?\s*([\s\S]*?)\s*```/) || content.match(/(\{[\s\S]*\})/);
    const jsonString = jsonMatch ? jsonMatch[1] : content;
    
    const evaluation = JSON.parse(jsonString);
    
    return {
      success: true,
      evaluation,
      ai_evaluated: true
    };
  } catch (error) {
    console.error('AI Code Evaluation Error:', error);
    return {
      success: false,
      error: error.message
    };
  }
};

/**
 * Adaptive difficulty adjustment based on student performance
 * @param {Array} previousScores - Array of previous test scores
 * @param {string} currentSubject - Current subject
 * @returns {string} Recommended difficulty level
 */
exports.adaptiveDifficultyAI = async (previousScores, currentSubject) => {
  try {
    if (!previousScores || previousScores.length === 0) {
      return 'medium'; // Default for new students
    }

    const avgScore = previousScores.reduce((a, b) => a + b, 0) / previousScores.length;
    const recentTrend = previousScores.slice(-3);
    
    const prompt = `As an adaptive learning AI, recommend difficulty level:

Student Performance:
- Average Score: ${avgScore.toFixed(2)}%
- Recent Scores: ${recentTrend.join(', ')}
- Subject: ${currentSubject}
- Total Tests: ${previousScores.length}

Based on this data, recommend: 'easy', 'medium', or 'hard'
Consider:
- If consistently scoring 85%+, increase difficulty
- If struggling (<60%), decrease difficulty
- If inconsistent, maintain current level
- Recent trend matters more than average

Return ONLY valid JSON:
{
  "recommended_difficulty": "easy/medium/hard",
  "reasoning": "Brief explanation",
  "confidence": 0.0-1.0
}`;

    const response = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: 'You are an adaptive learning AI. Provide precise difficulty recommendations based on student performance patterns.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.2,
      max_tokens: 200
    });

    const content = response.choices[0].message.content.trim();
    const jsonMatch = content.match(/```(?:json)?\s*([\s\S]*?)\s*```/) || content.match(/(\{[\s\S]*\})/);
    const jsonString = jsonMatch ? jsonMatch[1] : content;
    
    const result = JSON.parse(jsonString);
    
    return result.recommended_difficulty;
  } catch (error) {
    console.error('Adaptive Difficulty AI Error:', error);
    // Fallback to rule-based logic
    const avgScore = previousScores.reduce((a, b) => a + b, 0) / previousScores.length;
    if (avgScore >= 85) return 'hard';
    if (avgScore >= 60) return 'medium';
    return 'easy';
  }
};

/**
 * AI-powered chatbot for student assistance
 * @param {string} question - Student's question
 * @param {string} context - Current context (subject, test details, etc.)
 * @returns {string} AI assistant response
 */
exports.chatbotAssistant = async (question, context = '') => {
  try {
    const systemPrompt = `You are a helpful academic assistant for a leave management and testing system.

Your role:
- Help students understand the testing process
- Explain leave request procedures
- Provide study tips and guidance
- Answer questions about test results
- Be encouraging and supportive
- Do NOT provide answers to test questions
- Do NOT help with cheating

Context: ${context}`;

    const response = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: systemPrompt
        },
        {
          role: 'user',
          content: question
        }
      ],
      temperature: 0.7,
      max_tokens: 300
    });

    return {
      success: true,
      response: response.choices[0].message.content,
      ai_assistant: true
    };
  } catch (error) {
    console.error('Chatbot Error:', error);
    return {
      success: false,
      response: 'I apologize, but I\'m having trouble responding right now. Please try again later or contact support.',
      error: error.message
    };
  }
};

/**
 * Generate personalized study recommendations
 * @param {Object} studentData - Student performance data
 * @returns {Object} Study recommendations
 */
exports.generateStudyRecommendations = async (studentData) => {
  try {
    const { weakSubjects, strongSubjects, recentScores, upcomingLeave } = studentData;

    const prompt = `Generate personalized study recommendations:

Weak Subjects: ${weakSubjects?.join(', ') || 'None'}
Strong Subjects: ${strongSubjects?.join(', ') || 'None'}
Recent Test Scores: ${recentScores?.join(', ') || 'No data'}
Upcoming Leave: ${upcomingLeave?.days || 0} days

Provide:
1. Priority subjects to focus on
2. Specific topics to review
3. Study time allocation
4. Recommended resources

Return valid JSON:
{
  "priorities": ["subject1", "subject2"],
  "topics": [{"subject": "X", "topic": "Y", "reason": "Z"}],
  "study_plan": "Detailed plan",
  "estimated_hours": 10,
  "confidence_boost": "Motivational message"
}`;

    const response = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: 'You are an educational advisor providing personalized study guidance.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.6,
      max_tokens: 500
    });

    const content = response.choices[0].message.content.trim();
    const jsonMatch = content.match(/```(?:json)?\s*([\s\S]*?)\s*```/) || content.match(/(\{[\s\S]*\})/);
    const jsonString = jsonMatch ? jsonMatch[1] : content;
    
    return JSON.parse(jsonString);
  } catch (error) {
    console.error('Study Recommendations Error:', error);
    return {
      priorities: [],
      study_plan: 'Unable to generate recommendations at this time.',
      error: error.message
    };
  }
};

module.exports = {
  generateAIQuestion: exports.generateAIQuestion,
  evaluateCodeWithAI: exports.evaluateCodeWithAI,
  adaptiveDifficultyAI: exports.adaptiveDifficultyAI,
  chatbotAssistant: exports.chatbotAssistant,
  generateStudyRecommendations: exports.generateStudyRecommendations
};
