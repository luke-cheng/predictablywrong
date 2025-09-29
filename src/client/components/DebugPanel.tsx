import { useState } from 'react';
import { context } from '@devvit/web/client';
import { useAppContext } from '../contexts/AppContext';
import { API_ENDPOINTS } from '../../shared/types/api';

interface DebugPanelProps {
  questionId: string | null;
}

export const DebugPanel = ({ questionId }: DebugPanelProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isGeneratingVotes, setIsGeneratingVotes] = useState(false);
  const { questionDetails, myVote, myPrediction, myStats, myHistory, loading, error, refetch } =
    useAppContext();

  const generateTestVotes = async () => {
    if (!questionId) return;
    
    setIsGeneratingVotes(true);
    try {
      const response = await fetch(API_ENDPOINTS.GENERATE_TEST_VOTES, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ questionId }),
      });

      if (response.ok) {
        const result = await response.json();
        console.log('Test votes generated:', result);
        // Refresh data to show the new votes
        await refetch();
      } else {
        const errorData = await response.json();
        console.error('Failed to generate test votes:', errorData);
      }
    } catch (err) {
      console.error('Error generating test votes:', err);
    } finally {
      setIsGeneratingVotes(false);
    }
  };

  if (!questionId) return null;

  return (
    <div className="fixed top-4 left-4 z-50">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="bg-gray-800 text-white px-2 py-1 text-xs rounded shadow-lg hover:bg-gray-700 transition-colors"
      >
        🐛 Debug
      </button>

      {isOpen && (
        <div className="absolute top-8 left-0 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg shadow-xl p-4 max-w-sm max-h-96 overflow-auto">
          <div className="flex justify-between items-center mb-2">
            <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300">Debug Panel</h3>
            <button
              onClick={() => setIsOpen(false)}
              className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
            >
              ✕
            </button>
          </div>

          {/* Post Context Info */}
          <div className="mb-3 p-2 bg-gray-100 dark:bg-gray-700 rounded text-xs">
            <p>
              <strong>Post ID:</strong> {context.postId || 'None'}
            </p>
            <p>
              <strong>Subreddit:</strong> {context.subredditName || 'None'}
            </p>
            <p>
              <strong>Post Data:</strong> {JSON.stringify(context.postData, null, 2) || 'None'}
            </p>
          </div>

          {/* API Data */}
          <div className="space-y-3">
            <div className="space-y-2">
              <button
                onClick={refetch}
                disabled={loading}
                className="w-full bg-blue-500 text-white px-3 py-1 text-xs rounded hover:bg-blue-600 disabled:opacity-50"
              >
                {loading ? 'Loading...' : 'Refresh Data'}
              </button>
              
              <button
                onClick={generateTestVotes}
                disabled={isGeneratingVotes || loading}
                className="w-full bg-green-500 text-white px-3 py-1 text-xs rounded hover:bg-green-600 disabled:opacity-50"
              >
                {isGeneratingVotes ? 'Generating...' : 'Generate 25 Test Votes'}
              </button>
            </div>

            {error && (
              <div className="text-xs text-red-500 bg-red-50 dark:bg-red-900/20 p-2 rounded">
                Error: {error}
              </div>
            )}

            {!loading && (questionDetails || myVote || myPrediction || myStats || myHistory) && (
              <div className="space-y-2">
                <h4 className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                  API Responses:
                </h4>

                <div className="space-y-2">
                  {questionDetails && (
                    <div>
                      <p className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                        Question Details:
                      </p>
                      <pre className="text-xs bg-gray-50 dark:bg-gray-700 p-2 rounded overflow-auto max-h-32">
                        {JSON.stringify(questionDetails, null, 2)}
                      </pre>
                    </div>
                  )}

                  {myVote && (
                    <div>
                      <p className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                        My Vote:
                      </p>
                      <pre className="text-xs bg-gray-50 dark:bg-gray-700 p-2 rounded overflow-auto max-h-32">
                        {JSON.stringify(myVote, null, 2)}
                      </pre>
                    </div>
                  )}

                  {myPrediction && (
                    <div>
                      <p className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                        My Prediction:
                      </p>
                      <pre className="text-xs bg-gray-50 dark:bg-gray-700 p-2 rounded overflow-auto max-h-32">
                        {JSON.stringify(myPrediction, null, 2)}
                      </pre>
                    </div>
                  )}

                  {myStats && (
                    <div>
                      <p className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                        My Stats:
                      </p>
                      <pre className="text-xs bg-gray-50 dark:bg-gray-700 p-2 rounded overflow-auto max-h-32">
                        {JSON.stringify(myStats, null, 2)}
                      </pre>
                    </div>
                  )}

                  {myHistory && (
                    <div>
                      <p className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                        My History:
                      </p>
                      <pre className="text-xs bg-gray-50 dark:bg-gray-700 p-2 rounded overflow-auto max-h-32">
                        {JSON.stringify(myHistory, null, 2)}
                      </pre>
                    </div>
                  )}

                  {/* Complete Question Details with Vote Distribution */}
                  {questionDetails?.questionDetails && (
                    <div>
                      <p className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                        Complete Question Details:
                      </p>
                      <div className="text-xs bg-gray-50 dark:bg-gray-700 p-2 rounded overflow-auto max-h-40">
                        <div className="mb-2">
                          <strong>Question:</strong> {questionDetails.questionDetails.question.text}
                        </div>
                        <div className="mb-2">
                          <strong>Average Vote:</strong> {questionDetails.questionDetails.question.averageVote}
                        </div>
                        <div className="mb-2">
                          <strong>Total Votes:</strong> {questionDetails.questionDetails.allVotes?.length || 0}
                        </div>
                        <div className="mb-2">
                          <strong>Vote Distribution:</strong>
                          <pre className="text-xs mt-1">
                            {JSON.stringify(questionDetails.questionDetails.voteHistogram, null, 2)}
                          </pre>
                        </div>
                        <div className="mb-2">
                          <strong>All Votes:</strong>
                          <pre className="text-xs mt-1 max-h-20 overflow-auto">
                            {JSON.stringify(questionDetails.questionDetails.allVotes?.slice(0, 10), null, 2)}
                            {questionDetails.questionDetails.allVotes?.length > 10 && '...'}
                          </pre>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
