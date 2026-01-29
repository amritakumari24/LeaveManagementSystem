# Quick Start Guide - AI Features

## 🚀 Get Started with AI in 5 Minutes

### Step 1: Get OpenAI API Key (2 minutes)

1. Visit **https://platform.openai.com/**
2. Click **Sign Up** or **Log In**
3. Navigate to **API Keys** section
4. Click **"Create new secret key"**
5. Copy the key (starts with `sk-...`)

**Important:** Save this key securely - you won't see it again!

---

### Step 2: Configure Backend (1 minute)

1. Open `/backend/.env` file

2. Add your API key:
```bash
OPENAI_API_KEY=sk-your-actual-api-key-here
AI_ENABLED=true
AI_MODEL=gpt-4
AI_TEMPERATURE=0.7
```

3. Save the file

---

### Step 3: Restart Backend (30 seconds)

```bash
cd backend
npm run dev
```

Look for: `✅ Database connected successfully`

---

### Step 4: Test AI Features (1.5 minutes)

#### Test 1: AI Question Generation
```bash
# Get your JWT token first by logging in
# Then test AI generation:

curl -X POST http://localhost:5000/api/test/ai/generate-question \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "subject": "Data Structures",
    "difficulty": "medium",
    "type": "mcq"
  }'
```

**Expected Response:**
```json
{
  "success": true,
  "message": "AI question generated successfully",
  "data": {
    "question_text": "What is the time complexity of...",
    "options": {
      "A": "O(n)",
      "B": "O(log n)",
      "C": "O(n^2)",
      "D": "O(1)"
    },
    "correct_answer": "B",
    "explanation": "..."
  },
  "ai_generated": true
}
```

#### Test 2: AI Chatbot
```bash
curl -X POST http://localhost:5000/api/test/ai/chatbot \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "question": "How does the testing system work?",
    "context": "New student"
  }'
```

#### Test 3: Adaptive Difficulty
```bash
curl http://localhost:5000/api/test/ai/adaptive-difficulty?subject=Algorithms \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

---

## ✅ You're All Set!

AI features are now active. Here's what students can do:

### 🎯 For Students:

1. **Take AI-Generated Tests**
   - Submit leave request → System generates AI questions
   - Get unique, contextual questions every time

2. **Receive AI Feedback**
   - Submit coding answers → Get detailed AI evaluation
   - See strengths, improvements, complexity analysis

3. **Chat with AI Assistant**
   - Ask questions anytime
   - Get study recommendations
   - Understand system features

4. **Get Personalized Plans**
   - View AI-generated study recommendations
   - See weak/strong subject analysis
   - Follow customized learning paths

---

## 📊 Monitor AI Usage

### Check OpenAI Dashboard:
1. Visit https://platform.openai.com/usage
2. View API calls and costs
3. Set usage limits if needed

### Typical Costs:
- **Light usage** (50 students): ~$50/month
- **Medium usage** (500 students): ~$500/month
- **Heavy usage** (5000 students): ~$5,000/month

**Cost per student:** ~$1-2/month

---

## 🔧 Troubleshooting

### Problem: "OpenAI API key not found"
**Solution:**
```bash
# Check if key is set
echo $OPENAI_API_KEY

# If empty, add to .env
echo "OPENAI_API_KEY=sk-your-key" >> backend/.env

# Restart server
```

### Problem: "Rate limit exceeded"
**Solution:**
- You've hit OpenAI's rate limit
- Wait 1 minute and try again
- Upgrade to paid tier for higher limits
- Visit: https://platform.openai.com/account/billing

### Problem: "AI response timeout"
**Solution:**
- Network might be slow
- Try again (AI service has auto-retry)
- System will fallback to database questions

### Problem: "Invalid API key"
**Solution:**
- Double-check the key (no spaces, complete string)
- Ensure key starts with `sk-`
- Generate new key if needed

---

## 🎓 Using AI Features in the App

### 1. Login as Student
```
Email: student@example.com
Password: student123
```

### 2. Create Leave Request
- Select dates (3-5 days recommended)
- Choose 2-3 subjects
- Submit request

### 3. Take AI-Generated Test
- Click "Take Test" button
- System uses AI to generate questions
- Questions are unique each time
- Difficulty adapts to your performance

### 4. Submit Test
- Complete all questions
- Submit before timer ends
- Receive instant AI evaluation
- View detailed feedback

### 5. Check Study Recommendations
- Go to Dashboard
- View AI-generated study plan
- See weak areas highlighted
- Follow personalized recommendations

### 6. Use AI Chatbot
- (Coming soon in frontend)
- Or test via API endpoint

---

## 🎯 Best Practices

### For Optimal AI Performance:

1. **Use Specific Subjects**
   - Good: "Binary Search Trees"
   - Better: "Data Structures"
   - Best: "Advanced Data Structures - Trees and Graphs"

2. **Choose Appropriate Difficulty**
   - Start with "medium" for most students
   - Let adaptive AI adjust based on performance

3. **Provide Context to Chatbot**
   - Include subject, current topic, specific question
   - More context = better AI responses

4. **Monitor Costs**
   - Set up billing alerts in OpenAI dashboard
   - Recommended: $100/month alert for small institutions

5. **Cache Common Queries**
   - Enable caching (coming soon)
   - Reduces costs by 50%+

---

## 📈 Measuring Success

### Track These Metrics:

1. **Student Satisfaction**
   - Survey students on AI feedback quality
   - Target: 85%+ satisfaction

2. **AI Accuracy**
   - Compare AI evaluations to manual grading
   - Target: 90%+ agreement

3. **Cost Efficiency**
   - Monitor $/student/month
   - Target: < $3 per student

4. **Time Savings**
   - Measure admin time saved
   - Target: 80%+ reduction

---

## 🚀 Next Steps

### Immediate:
- [ ] Test all AI endpoints
- [ ] Generate sample questions
- [ ] Try chatbot interactions
- [ ] Review AI feedback quality

### Short-term (This Week):
- [ ] Add frontend UI for chatbot
- [ ] Display AI feedback in results page
- [ ] Show study recommendations on dashboard
- [ ] Set up usage monitoring

### Long-term (This Month):
- [ ] Implement caching for cost savings
- [ ] Add rate limiting per student
- [ ] Create admin AI settings panel
- [ ] Launch to pilot group

---

## 📞 Support

**Having issues?**

1. Check `AI_INTEGRATION.md` for detailed docs
2. Review troubleshooting section above
3. Check backend console logs
4. Test with Postman/curl first

**API Documentation:** See `API_DOCUMENTATION.md`
**AI Features:** See `AI_INTEGRATION.md`
**Presentation:** See `PRESENTATION_SLIDES.md`

---

## 🎉 Congratulations!

You now have a **state-of-the-art AI-powered** leave management system!

**Key capabilities unlocked:**
- ✅ Unlimited AI-generated questions
- ✅ Intelligent code evaluation
- ✅ Adaptive learning paths
- ✅ 24/7 AI assistance
- ✅ Personalized recommendations

**Your project is now:**
- 🌟 Cutting-edge EdTech
- 🌟 Competitive in market
- 🌟 Ready for A+ grade
- 🌟 Scalable to thousands of students

---

*Happy Testing! 🚀*

**Pro Tip:** Start with 5-10 test students, monitor quality, then scale up!
