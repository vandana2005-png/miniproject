import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import Navbar from '../components/Navbar';
import { 
  BookOpen, 
  CheckCircle, 
  ArrowRight, 
  ArrowLeft,
  Clock,
  Target,
  Brain,
  Heart,
  Briefcase
} from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';

const Questions = () => {
  const { user } = useAuth();
  const { isDark } = useTheme();
  const [questions, setQuestions] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    fetchQuestions();
  }, []);

  const fetchQuestions = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/questions');
      setQuestions(response.data.questions);
    } catch (error) {
      console.error('Error fetching questions:', error);
      toast.error('Failed to load questions');
    } finally {
      setLoading(false);
    }
  };

  const handleAnswer = (questionId, answer) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: answer
    }));
  };

  const handleNext = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(prev => prev + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(prev => prev - 1);
    }
  };

  const handleSubmit = async () => {
    try {
      setSubmitting(true);
      const answerArray = Object.entries(answers).map(([questionId, answer]) => ({
        questionId,
        answer
      }));

      await axios.post('/api/questions/submit', { answers: answerArray });
      setCompleted(true);
      toast.success('Answers submitted successfully!');
    } catch (error) {
      console.error('Error submitting answers:', error);
      toast.error('Failed to submit answers');
    } finally {
      setSubmitting(false);
    }
  };

  const getCategoryIcon = (category) => {
    switch (category) {
      case 'interests':
        return <Heart className="w-6 h-6 text-red-500" />;
      case 'skills':
        return <Brain className="w-6 h-6 text-blue-500" />;
      case 'personality':
        return <Target className="w-6 h-6 text-green-500" />;
      case 'career-goals':
        return <Briefcase className="w-6 h-6 text-purple-500" />;
      default:
        return <BookOpen className="w-6 h-6 text-gray-500" />;
    }
  };

  const getCategoryColor = (category) => {
    switch (category) {
      case 'interests':
        return 'bg-red-50 border-red-200';
      case 'skills':
        return 'bg-blue-50 border-blue-200';
      case 'personality':
        return 'bg-green-50 border-green-200';
      case 'career-goals':
        return 'bg-purple-50 border-purple-200';
      default:
        return 'bg-gray-50 border-gray-200';
    }
  };

  if (loading) {
    return (
      <div className={`min-h-screen ${isDark ? 'bg-gray-900' : 'bg-gray-50'}`}>
        <Navbar />
        <div className="flex items-center justify-center min-h-[calc(100vh-64px)]">
          <div className="spinner"></div>
        </div>
      </div>
    );
  }

  if (completed) {
    return (
      <div className={`min-h-screen ${isDark ? 'bg-gray-900' : 'bg-gray-50'}`}>
        <Navbar />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-4">
              Assessment Completed!
            </h1>
            <p className="text-lg text-gray-600 mb-8">
              Thank you for completing the assessment. Your answers have been saved and will be used to generate personalized recommendations.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a
                href="/dashboard"
                className="btn-primary px-8 py-3"
              >
                Go to Dashboard
              </a>
              <a
                href="/games"
                className="btn-secondary px-8 py-3"
              >
                Play Games
              </a>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className={`min-h-screen ${isDark ? 'bg-gray-900' : 'bg-gray-50'}`}>
        <Navbar />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center">
            <BookOpen className="w-16 h-16 text-gray-400 mx-auto mb-6" />
            <h1 className="text-2xl font-bold text-gray-900 mb-4">
              No Questions Available
            </h1>
            <p className="text-gray-600 mb-8">
              There are currently no questions available for your user type.
            </p>
            <a
              href="/dashboard"
              className="btn-primary px-8 py-3"
            >
              Back to Dashboard
            </a>
          </div>
        </div>
      </div>
    );
  }

  const question = questions[currentQuestion];
  const progress = ((currentQuestion + 1) / questions.length) * 100;

  return (
    <div className={`min-h-screen ${isDark ? 'bg-gray-900' : 'bg-gray-50'}`}>
      <Navbar />
      
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-medium text-gray-700">
              Question {currentQuestion + 1} of {questions.length}
            </span>
            <span className="text-sm text-gray-500">
              {Math.round(progress)}% Complete
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-primary-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        </div>

        {/* Question Card */}
        <div className="card">
          <div className="flex items-center mb-6">
            {getCategoryIcon(question.category)}
            <div className="ml-3">
              <h2 className="text-lg font-semibold text-gray-900 capitalize">
                {question.category.replace('-', ' ')}
              </h2>
              <p className="text-sm text-gray-500">
                {question.type === 'multiple-choice' ? 'Multiple Choice' : 
                 question.type === 'rating' ? 'Rating Scale' :
                 question.type === 'boolean' ? 'Yes/No' : 'Text Response'}
              </p>
            </div>
          </div>

          <h3 className="text-xl font-semibold text-gray-900 mb-6">
            {question.question}
          </h3>

          {/* Answer Options */}
          <div className="space-y-4">
            {question.type === 'multiple-choice' && question.options && (
              question.options.map((option, index) => (
                <label
                  key={index}
                  className={`flex items-center p-4 rounded-lg border-2 cursor-pointer transition-all ${
                    answers[question._id] === option
                      ? 'border-primary-500 bg-primary-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <input
                    type="radio"
                    name={`question-${question._id}`}
                    value={option}
                    checked={answers[question._id] === option}
                    onChange={() => handleAnswer(question._id, option)}
                    className="sr-only"
                  />
                  <div className={`w-4 h-4 rounded-full border-2 mr-3 ${
                    answers[question._id] === option
                      ? 'border-primary-500 bg-primary-500'
                      : 'border-gray-300'
                  }`}>
                    {answers[question._id] === option && (
                      <div className="w-2 h-2 bg-white rounded-full mx-auto mt-0.5"></div>
                    )}
                  </div>
                  <span className="text-gray-900">{option}</span>
                </label>
              ))
            )}

            {question.type === 'rating' && (
              <div className="space-y-4">
                <div className="flex justify-between text-sm text-gray-500 mb-2">
                  <span>Strongly Disagree</span>
                  <span>Strongly Agree</span>
                </div>
                <div className="flex space-x-4">
                  {[1, 2, 3, 4, 5].map((rating) => (
                    <label
                      key={rating}
                      className={`flex items-center justify-center w-12 h-12 rounded-full border-2 cursor-pointer transition-all ${
                        answers[question._id] === rating.toString()
                          ? 'border-primary-500 bg-primary-500 text-white'
                          : 'border-gray-300 hover:border-gray-400'
                      }`}
                    >
                      <input
                        type="radio"
                        name={`question-${question._id}`}
                        value={rating}
                        checked={answers[question._id] === rating.toString()}
                        onChange={() => handleAnswer(question._id, rating.toString())}
                        className="sr-only"
                      />
                      <span className="font-semibold">{rating}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {question.type === 'boolean' && (
              <div className="flex space-x-4">
                <label className={`flex items-center p-4 rounded-lg border-2 cursor-pointer transition-all ${
                  answers[question._id] === 'Yes'
                    ? 'border-primary-500 bg-primary-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}>
                  <input
                    type="radio"
                    name={`question-${question._id}`}
                    value="Yes"
                    checked={answers[question._id] === 'Yes'}
                    onChange={() => handleAnswer(question._id, 'Yes')}
                    className="sr-only"
                  />
                  <div className={`w-4 h-4 rounded-full border-2 mr-3 ${
                    answers[question._id] === 'Yes'
                      ? 'border-primary-500 bg-primary-500'
                      : 'border-gray-300'
                  }`}>
                    {answers[question._id] === 'Yes' && (
                      <div className="w-2 h-2 bg-white rounded-full mx-auto mt-0.5"></div>
                    )}
                  </div>
                  <span className="text-gray-900">Yes</span>
                </label>
                <label className={`flex items-center p-4 rounded-lg border-2 cursor-pointer transition-all ${
                  answers[question._id] === 'No'
                    ? 'border-primary-500 bg-primary-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}>
                  <input
                    type="radio"
                    name={`question-${question._id}`}
                    value="No"
                    checked={answers[question._id] === 'No'}
                    onChange={() => handleAnswer(question._id, 'No')}
                    className="sr-only"
                  />
                  <div className={`w-4 h-4 rounded-full border-2 mr-3 ${
                    answers[question._id] === 'No'
                      ? 'border-primary-500 bg-primary-500'
                      : 'border-gray-300'
                  }`}>
                    {answers[question._id] === 'No' && (
                      <div className="w-2 h-2 bg-white rounded-full mx-auto mt-0.5"></div>
                    )}
                  </div>
                  <span className="text-gray-900">No</span>
                </label>
              </div>
            )}

            {question.type === 'text' && (
              <textarea
                value={answers[question._id] || ''}
                onChange={(e) => handleAnswer(question._id, e.target.value)}
                placeholder="Enter your answer here..."
                className="w-full p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
                rows={4}
              />
            )}
          </div>

          {/* Navigation Buttons */}
          <div className="flex justify-between mt-8">
            <button
              onClick={handlePrevious}
              disabled={currentQuestion === 0}
              className="btn-secondary px-6 py-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Previous
            </button>

            <div className="flex items-center text-sm text-gray-500">
              <Clock className="w-4 h-4 mr-1" />
              {Math.ceil((questions.length - currentQuestion) * 0.5)} min remaining
            </div>

            {currentQuestion === questions.length - 1 ? (
              <button
                onClick={handleSubmit}
                disabled={submitting || !answers[question._id]}
                className="btn-primary px-6 py-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? (
                  <div className="flex items-center">
                    <div className="spinner mr-2"></div>
                    Submitting...
                  </div>
                ) : (
                  <>
                    Submit Answers
                    <CheckCircle className="w-4 h-4 ml-2" />
                  </>
                )}
              </button>
            ) : (
              <button
                onClick={handleNext}
                disabled={!answers[question._id]}
                className="btn-primary px-6 py-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
                <ArrowRight className="w-4 h-4 ml-2" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Questions;

