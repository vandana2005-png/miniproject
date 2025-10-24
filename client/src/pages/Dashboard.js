import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import Navbar from '../components/Navbar';
import { 
  BookOpen, 
  Gamepad2, 
  MessageCircle, 
  Target, 
  TrendingUp,
  Users,
  Award,
  Clock,
  ArrowRight,
  Star,
  BarChart3,
  Lightbulb
} from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const { user } = useAuth();
  const { isDark } = useTheme();
  const [stats, setStats] = useState({
    questionsAnswered: 0,
    gamesPlayed: 0,
    recommendations: 0,
    chatMessages: 0
  });
  const [recentActivity, setRecentActivity] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Fetch user recommendations
      const recResponse = await axios.get('/api/recommendations');
      setRecommendations(recResponse.data.recommendations || {});

      // Fetch user stats
      const userResponse = await axios.get('/api/users/profile');
      const userData = userResponse.data.user;
      
      setStats({
        questionsAnswered: userData.questionAnswers?.length || 0,
        gamesPlayed: userData.gameResults?.length || 0,
        recommendations: Object.values(userData.recommendations || {}).flat().length,
        chatMessages: 0 // This would come from chat history
      });

      // Mock recent activity
      setRecentActivity([
        {
          id: 1,
          type: 'question',
          title: 'Completed Career Assessment',
          time: '2 hours ago',
          icon: <BookOpen className="w-5 h-5 text-primary-600" />
        },
        {
          id: 2,
          type: 'game',
          title: 'Played Skill Assessment Game',
          time: '1 day ago',
          icon: <Gamepad2 className="w-5 h-5 text-green-600" />
        },
        {
          id: 3,
          type: 'recommendation',
          title: 'Received 5 new career suggestions',
          time: '2 days ago',
          icon: <Target className="w-5 h-5 text-purple-600" />
        }
      ]);

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  const getDashboardContent = () => {
    if (user.userType === 'school') {
      return {
        title: 'School Student Dashboard',
        description: 'Explore educational content, games, and get personalized subject recommendations.',
        features: [
          {
            icon: <BookOpen className="w-8 h-8 text-primary-600" />,
            title: 'Educational Questions',
            description: 'Answer questions about various subjects to assess your knowledge and interests.',
            link: '/questions',
            color: 'bg-blue-50 border-blue-200'
          },
          {
            icon: <Gamepad2 className="w-8 h-8 text-green-600" />,
            title: 'Learning Games',
            description: 'Play interactive games designed to enhance your learning experience.',
            link: '/games',
            color: 'bg-green-50 border-green-200'
          },
          {
            icon: <MessageCircle className="w-8 h-8 text-purple-600" />,
            title: 'AI Study Assistant',
            description: 'Get help with your studies and career questions from our AI assistant.',
            link: '/chat',
            color: 'bg-purple-50 border-purple-200'
          },
          {
            icon: <Target className="w-8 h-8 text-orange-600" />,
            title: 'Subject Recommendations',
            description: 'Get personalized recommendations for subjects and career paths.',
            link: '/recommendations',
            color: 'bg-orange-50 border-orange-200'
          }
        ]
      };
    } else {
      return {
        title: 'College Student Dashboard',
        description: 'Explore career opportunities, courses, and get personalized guidance for your future.',
        features: [
          {
            icon: <BookOpen className="w-8 h-8 text-primary-600" />,
            title: 'Career Assessment',
            description: 'Complete comprehensive career assessments to discover your ideal career path.',
            link: '/questions',
            color: 'bg-blue-50 border-blue-200'
          },
          {
            icon: <Gamepad2 className="w-8 h-8 text-green-600" />,
            title: 'Skill Assessment Games',
            description: 'Play games that assess your skills and interests for career matching.',
            link: '/games',
            color: 'bg-green-50 border-green-200'
          },
          {
            icon: <MessageCircle className="w-8 h-8 text-purple-600" />,
            title: 'AI Career Counselor',
            description: 'Get personalized career advice and guidance from our AI counselor.',
            link: '/chat',
            color: 'bg-purple-50 border-purple-200'
          },
          {
            icon: <Target className="w-8 h-8 text-orange-600" />,
            title: 'Career Recommendations',
            description: 'Discover career paths, courses, colleges, and job opportunities.',
            link: '/recommendations',
            color: 'bg-orange-50 border-orange-200'
          }
        ]
      };
    }
  };

  const dashboardContent = getDashboardContent();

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

  return (
    <div className={`min-h-screen ${isDark ? 'bg-gray-900' : 'bg-gray-50'}`}>
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            {getGreeting()}, {user.name}! 👋
          </h1>
          <p className="text-lg text-gray-600">
            {dashboardContent.description}
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="card">
            <div className="flex items-center">
              <div className="p-3 bg-blue-100 rounded-lg">
                <BookOpen className="w-6 h-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Questions Answered</p>
                <p className="text-2xl font-bold text-gray-900">{stats.questionsAnswered}</p>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center">
              <div className="p-3 bg-green-100 rounded-lg">
                <Gamepad2 className="w-6 h-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Games Played</p>
                <p className="text-2xl font-bold text-gray-900">{stats.gamesPlayed}</p>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center">
              <div className="p-3 bg-purple-100 rounded-lg">
                <Target className="w-6 h-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Recommendations</p>
                <p className="text-2xl font-bold text-gray-900">{stats.recommendations}</p>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center">
              <div className="p-3 bg-orange-100 rounded-lg">
                <MessageCircle className="w-6 h-6 text-orange-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Chat Messages</p>
                <p className="text-2xl font-bold text-gray-900">{stats.chatMessages}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Features Section */}
          <div className="lg:col-span-2">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              Explore Your Options
            </h2>
            <div className="grid md:grid-cols-2 gap-6">
              {dashboardContent.features.map((feature, index) => (
                <Link
                  key={index}
                  to={feature.link}
                  className={`card hover:shadow-lg transition-all duration-200 hover:scale-105 ${feature.color}`}
                >
                  <div className="flex items-start">
                    <div className="flex-shrink-0">
                      {feature.icon}
                    </div>
                    <div className="ml-4 flex-1">
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">
                        {feature.title}
                      </h3>
                      <p className="text-gray-600 mb-4">
                        {feature.description}
                      </p>
                      <div className="flex items-center text-primary-600 font-medium">
                        Get Started
                        <ArrowRight className="w-4 h-4 ml-1" />
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Recent Activity */}
            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <Clock className="w-5 h-5 mr-2 text-primary-600" />
                Recent Activity
              </h3>
              <div className="space-y-4">
                {recentActivity.map((activity) => (
                  <div key={activity.id} className="flex items-start">
                    <div className="flex-shrink-0">
                      {activity.icon}
                    </div>
                    <div className="ml-3 flex-1">
                      <p className="text-sm font-medium text-gray-900">
                        {activity.title}
                      </p>
                      <p className="text-xs text-gray-500">
                        {activity.time}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Recommendations */}
            {recommendations.careers && recommendations.careers.length > 0 && (
              <div className="card">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <Lightbulb className="w-5 h-5 mr-2 text-yellow-600" />
                  Top Recommendations
                </h3>
                <div className="space-y-3">
                  {recommendations.careers.slice(0, 3).map((career, index) => (
                    <div key={index} className="flex items-center">
                      <div className="flex-shrink-0">
                        <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                          <span className="text-primary-600 font-semibold text-sm">
                            {index + 1}
                          </span>
                        </div>
                      </div>
                      <div className="ml-3">
                        <p className="text-sm font-medium text-gray-900">{career}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <Link
                  to="/recommendations"
                  className="block mt-4 text-center text-primary-600 hover:text-primary-700 font-medium"
                >
                  View All Recommendations
                </Link>
              </div>
            )}

            {/* Progress Card */}
            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <TrendingUp className="w-5 h-5 mr-2 text-green-600" />
                Your Progress
              </h3>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-600">Profile Completion</span>
                    <span className="text-gray-900">75%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-primary-600 h-2 rounded-full" style={{ width: '75%' }}></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-600">Assessments</span>
                    <span className="text-gray-900">60%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-green-600 h-2 rounded-full" style={{ width: '60%' }}></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-600">Games Played</span>
                    <span className="text-gray-900">40%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-purple-600 h-2 rounded-full" style={{ width: '40%' }}></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

