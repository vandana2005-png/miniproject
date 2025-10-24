import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import Navbar from '../components/Navbar';
import { 
  Gamepad2, 
  Play, 
  Trophy, 
  Clock,
  Target,
  Brain,
  Star,
  Award,
  TrendingUp,
  CheckCircle
} from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';

const Games = () => {
  const { user } = useAuth();
  const { isDark } = useTheme();
  const [games, setGames] = useState([]);
  const [selectedGame, setSelectedGame] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [gameStarted, setGameStarted] = useState(false);
  const [gameCompleted, setGameCompleted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchGames();
  }, []);

  const fetchGames = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/games');
      setGames(response.data.games);
    } catch (error) {
      console.error('Error fetching games:', error);
      toast.error('Failed to load games');
    } finally {
      setLoading(false);
    }
  };

  const startGame = (game) => {
    setSelectedGame(game);
    setCurrentQuestion(0);
    setAnswers({});
    setScore(0);
    setTimeLeft(game.duration * 60); // Convert minutes to seconds
    setGameStarted(true);
    setGameCompleted(false);
  };

  const handleAnswer = (questionId, answer) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: answer
    }));
  };

  const handleNext = () => {
    if (currentQuestion < selectedGame.questions.length - 1) {
      setCurrentQuestion(prev => prev + 1);
    } else {
      finishGame();
    }
  };

  const finishGame = () => {
    // Calculate score based on correct answers
    let correctAnswers = 0;
    selectedGame.questions.forEach((question, index) => {
      const userAnswer = answers[question._id || index];
      if (userAnswer === question.correctAnswer) {
        correctAnswers++;
      }
    });

    const finalScore = Math.round((correctAnswers / selectedGame.questions.length) * 100);
    setScore(finalScore);
    setGameCompleted(true);
  };

  const submitGameResults = async () => {
    try {
      setSubmitting(true);
      const answerArray = Object.entries(answers).map(([questionId, answer]) => ({
        questionId,
        answer
      }));

      await axios.post(`/api/games/${selectedGame._id}/submit`, {
        answers: answerArray,
        score
      });

      toast.success('Game results submitted successfully!');
      setSelectedGame(null);
      setGameStarted(false);
      setGameCompleted(false);
    } catch (error) {
      console.error('Error submitting game results:', error);
      toast.error('Failed to submit game results');
    } finally {
      setSubmitting(false);
    }
  };

  const getGameIcon = (type) => {
    switch (type) {
      case 'skill-assessment':
        return <Brain className="w-8 h-8 text-blue-600" />;
      case 'interest-exploration':
        return <Target className="w-8 h-8 text-green-600" />;
      case 'personality-test':
        return <Star className="w-8 h-8 text-purple-600" />;
      case 'learning-style':
        return <Award className="w-8 h-8 text-orange-600" />;
      case 'career-exploration':
        return <Trophy className="w-8 h-8 text-red-600" />;
      default:
        return <Gamepad2 className="w-8 h-8 text-gray-600" />;
    }
  };

  const getGameColor = (type) => {
    switch (type) {
      case 'skill-assessment':
        return 'bg-blue-50 border-blue-200';
      case 'interest-exploration':
        return 'bg-green-50 border-green-200';
      case 'personality-test':
        return 'bg-purple-50 border-purple-200';
      case 'learning-style':
        return 'bg-orange-50 border-orange-200';
      case 'career-exploration':
        return 'bg-red-50 border-red-200';
      default:
        return 'bg-gray-50 border-gray-200';
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Timer effect
  useEffect(() => {
    if (gameStarted && timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0 && gameStarted) {
      finishGame();
    }
  }, [timeLeft, gameStarted]);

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

  if (selectedGame && gameStarted && !gameCompleted) {
    const question = selectedGame.questions[currentQuestion];
    const progress = ((currentQuestion + 1) / selectedGame.questions.length) * 100;

    return (
      <div className={`min-h-screen ${isDark ? 'bg-gray-900' : 'bg-gray-50'}`}>
        <Navbar />
        
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Game Header */}
          <div className="card mb-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                {getGameIcon(selectedGame.type)}
                <div className="ml-4">
                  <h1 className="text-xl font-bold text-gray-900">{selectedGame.name}</h1>
                  <p className="text-gray-600">{selectedGame.description}</p>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <div className="flex items-center text-sm text-gray-600">
                  <Clock className="w-4 h-4 mr-1" />
                  {formatTime(timeLeft)}
                </div>
                <div className="text-sm text-gray-600">
                  Question {currentQuestion + 1} of {selectedGame.questions.length}
                </div>
              </div>
            </div>
            
            {/* Progress Bar */}
            <div className="mt-4">
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-primary-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${progress}%` }}
                ></div>
              </div>
            </div>
          </div>

          {/* Question Card */}
          <div className="card">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">
              {question.question}
            </h2>

            <div className="space-y-4">
              {question.options && question.options.map((option, index) => (
                <label
                  key={index}
                  className={`flex items-center p-4 rounded-lg border-2 cursor-pointer transition-all ${
                    answers[question._id || currentQuestion] === option
                      ? 'border-primary-500 bg-primary-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <input
                    type="radio"
                    name={`question-${currentQuestion}`}
                    value={option}
                    checked={answers[question._id || currentQuestion] === option}
                    onChange={() => handleAnswer(question._id || currentQuestion, option)}
                    className="sr-only"
                  />
                  <div className={`w-4 h-4 rounded-full border-2 mr-3 ${
                    answers[question._id || currentQuestion] === option
                      ? 'border-primary-500 bg-primary-500'
                      : 'border-gray-300'
                  }`}>
                    {answers[question._id || currentQuestion] === option && (
                      <div className="w-2 h-2 bg-white rounded-full mx-auto mt-0.5"></div>
                    )}
                  </div>
                  <span className="text-gray-900">{option}</span>
                </label>
              ))}
            </div>

            <div className="flex justify-end mt-8">
              <button
                onClick={handleNext}
                disabled={!answers[question._id || currentQuestion]}
                className="btn-primary px-6 py-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {currentQuestion === selectedGame.questions.length - 1 ? 'Finish Game' : 'Next Question'}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (selectedGame && gameCompleted) {
    return (
      <div className={`min-h-screen ${isDark ? 'bg-gray-900' : 'bg-gray-50'}`}>
        <Navbar />
        
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="card text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Trophy className="w-8 h-8 text-green-600" />
            </div>
            
            <h1 className="text-3xl font-bold text-gray-900 mb-4">
              Game Completed!
            </h1>
            
            <div className="mb-8">
              <div className="text-6xl font-bold text-primary-600 mb-2">
                {score}%
              </div>
              <p className="text-lg text-gray-600">
                Your score for {selectedGame.name}
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-6 mb-8">
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-900">{selectedGame.questions.length}</div>
                <div className="text-sm text-gray-600">Questions</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-900">{Math.round(score * selectedGame.questions.length / 100)}</div>
                <div className="text-sm text-gray-600">Correct</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-900">{selectedGame.duration} min</div>
                <div className="text-sm text-gray-600">Duration</div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={submitGameResults}
                disabled={submitting}
                className="btn-primary px-8 py-3 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? (
                  <div className="flex items-center">
                    <div className="spinner mr-2"></div>
                    Submitting...
                  </div>
                ) : (
                  <>
                    Submit Results
                    <CheckCircle className="w-4 h-4 ml-2" />
                  </>
                )}
              </button>
              <button
                onClick={() => {
                  setSelectedGame(null);
                  setGameStarted(false);
                  setGameCompleted(false);
                }}
                className="btn-secondary px-8 py-3"
              >
                Play Another Game
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${isDark ? 'bg-gray-900' : 'bg-gray-50'}`}>
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            Interactive Games
          </h1>
          <p className="text-lg text-gray-600">
            Play engaging games designed to assess your skills, interests, and learning preferences.
          </p>
        </div>

        {games.length === 0 ? (
          <div className="text-center py-12">
            <Gamepad2 className="w-16 h-16 text-gray-400 mx-auto mb-6" />
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              No Games Available
            </h2>
            <p className="text-gray-600 mb-8">
              There are currently no games available for your user type.
            </p>
            <a
              href="/dashboard"
              className="btn-primary px-8 py-3"
            >
              Back to Dashboard
            </a>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {games.map((game) => (
              <div
                key={game._id}
                className={`card hover:shadow-lg transition-all duration-200 hover:scale-105 ${getGameColor(game.type)}`}
              >
                <div className="flex items-start mb-4">
                  {getGameIcon(game.type)}
                  <div className="ml-3 flex-1">
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                      {game.name}
                    </h3>
                    <p className="text-gray-600 text-sm mb-4">
                      {game.description}
                    </p>
                  </div>
                </div>

                <div className="space-y-3 mb-6">
                  <div className="flex items-center text-sm text-gray-600">
                    <Clock className="w-4 h-4 mr-2" />
                    {game.duration} minutes
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <Target className="w-4 h-4 mr-2" />
                    {game.questions.length} questions
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <TrendingUp className="w-4 h-4 mr-2" />
                    {game.type.replace('-', ' ')}
                  </div>
                </div>

                <button
                  onClick={() => startGame(game)}
                  className="w-full btn-primary py-3"
                >
                  <Play className="w-4 h-4 mr-2" />
                  Play Game
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Games;

