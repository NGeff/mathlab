import { useState } from 'react';
import { Check, X, AlertCircle, Award, RotateCcw } from 'lucide-react';

export default function QuestionDisplay({ questions, onSubmit, previousAnswers }) {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [showResults, setShowResults] = useState(false);
  const [results, setResults] = useState(null);

  const handleSelectOption = (questionId, optionId) => {
    if (showResults) return;
    setAnswers({ ...answers, [questionId]: optionId });
  };

  const handleSubmit = async () => {
    const answerArray = questions.map(q => ({
      questionId: q._id,
      selectedOptionId: answers[q._id] || null,
    }));

    const unanswered = questions.filter(q => !answers[q._id]);
    if (unanswered.length > 0) {
      if (!confirm(`You have ${unanswered.length} unanswered question(s). Submit anyway?`)) {
        return;
      }
    }

    const result = await onSubmit(answerArray);
    if (result) {
      setResults(result);
      setShowResults(true);
    }
  };

  const handleRetry = () => {
    setCurrentQuestion(0);
    setAnswers({});
    setShowResults(false);
    setResults(null);
  };

  const handleNext = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const getAnsweredCount = () => {
    return Object.keys(answers).length;
  };

  const getResultForQuestion = (questionId) => {
    if (!results) return null;
    return results.answers.find(a => a.questionId === questionId);
  };

  if (questions.length === 0) {
    return (
      <div className="text-center py-12 text-slate-500 font-semibold bg-slate-50 rounded-xl border-2 border-dashed border-slate-300">
        No practice questions available for this lesson.
      </div>
    );
  }

  if (showResults && results) {
    const percentage = parseFloat(results.percentage);
    const passed = percentage >= 70;

    return (
      <div className="space-y-6">
        <div className={`p-8 rounded-2xl text-center ${passed ? 'bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-300' : 'bg-gradient-to-br from-amber-50 to-orange-50 border-2 border-amber-300'}`}>
          <div className={`w-20 h-20 mx-auto mb-4 rounded-full flex items-center justify-center ${passed ? 'bg-green-500' : 'bg-amber-500'}`}>
            <Award className="w-10 h-10 text-white" />
          </div>
          <h3 className={`text-2xl font-bold mb-2 ${passed ? 'text-green-900' : 'text-amber-900'}`}>
            {passed ? 'Great Job!' : 'Keep Practicing!'}
          </h3>
          <p className={`text-lg font-semibold mb-4 ${passed ? 'text-green-700' : 'text-amber-700'}`}>
            You scored {results.score} out of {results.totalQuestions} ({percentage}%)
          </p>
          <div className="flex gap-3 justify-center">
            <button onClick={handleRetry} className="btn-primary">
              <RotateCcw className="w-4 h-4" /> Try Again
            </button>
          </div>
        </div>

        <div className="space-y-4">
          <h4 className="font-bold text-slate-900 text-lg">Review Your Answers</h4>
          {questions.map((question, index) => {
            const result = getResultForQuestion(question._id);
            const isCorrect = result?.isCorrect;

            return (
              <div key={question._id} className={`p-5 rounded-xl border-2 ${isCorrect ? 'bg-green-50 border-green-300' : 'bg-red-50 border-red-300'}`}>
                <div className="flex items-start gap-3 mb-4">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${isCorrect ? 'bg-green-500' : 'bg-red-500'}`}>
                    {isCorrect ? (
                      <Check className="w-5 h-5 text-white" />
                    ) : (
                      <X className="w-5 h-5 text-white" />
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className={`px-3 py-1 rounded-lg text-sm font-bold ${isCorrect ? 'bg-green-200 text-green-800' : 'bg-red-200 text-red-800'}`}>
                        Q{index + 1}
                      </span>
                      <span className={`text-sm font-bold ${isCorrect ? 'text-green-700' : 'text-red-700'}`}>
                        {isCorrect ? 'Correct' : 'Incorrect'}
                      </span>
                    </div>
                    <p className="font-semibold text-slate-900 mb-3">{question.question}</p>

                    <div className="space-y-2">
                      {question.options.map((option, optIndex) => {
                        const isSelected = answers[question._id] === option._id;
                        const isCorrectOption = option.isCorrect;

                        return (
                          <div
                            key={option._id}
                            className={`flex items-center gap-3 p-3 rounded-lg border-2 ${
                              isCorrectOption
                                ? 'bg-green-100 border-green-400'
                                : isSelected
                                ? 'bg-red-100 border-red-400'
                                : 'bg-white border-slate-200'
                            }`}
                          >
                            <span className="text-sm font-bold text-slate-700 w-6">
                              {String.fromCharCode(65 + optIndex)}.
                            </span>
                            <span className={`text-sm flex-1 ${isCorrectOption ? 'font-semibold text-green-900' : 'text-slate-700'}`}>
                              {option.text}
                            </span>
                            {isSelected && !isCorrectOption && (
                              <X className="w-5 h-5 text-red-600 shrink-0" />
                            )}
                            {isCorrectOption && (
                              <Check className="w-5 h-5 text-green-600 shrink-0" />
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {question.explanation && (
                      <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
                        <p className="text-xs font-bold text-blue-900 mb-1 flex items-center gap-2">
                          <AlertCircle className="w-4 h-4" /> Explanation
                        </p>
                        <p className="text-sm text-blue-800">{question.explanation}</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  const question = questions[currentQuestion];
  const progress = ((getAnsweredCount() / questions.length) * 100).toFixed(0);

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-bold text-slate-700">
            Question {currentQuestion + 1} of {questions.length}
          </span>
          <span className="text-sm font-bold text-indigo-600">
            {getAnsweredCount()}/{questions.length} answered
          </span>
        </div>
        <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div className="p-6 bg-white rounded-xl border-2 border-slate-200 shadow-lg">
        <div className="flex items-center gap-3 mb-4">
          <span className="px-4 py-2 bg-indigo-100 text-indigo-700 rounded-lg text-sm font-bold">
            Q{currentQuestion + 1}
          </span>
          <span className="text-xs text-slate-500 font-medium">
            {question.points} {question.points === 1 ? 'point' : 'points'}
          </span>
        </div>

        <p className="text-lg font-semibold text-slate-900 mb-6 leading-relaxed">
          {question.question}
        </p>

        <div className="space-y-3">
          {question.options.map((option, index) => {
            const isSelected = answers[question._id] === option._id;

            return (
              <button
                key={option._id}
                type="button"
                onClick={() => handleSelectOption(question._id, option._id)}
                className={`w-full flex items-center gap-4 p-4 rounded-xl border-2 transition-all text-left ${
                  isSelected
                    ? 'bg-indigo-50 border-indigo-500 shadow-md'
                    : 'bg-slate-50 border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/50'
                }`}
              >
                <div
                  className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 transition-all ${
                    isSelected
                      ? 'bg-indigo-500 border-indigo-600'
                      : 'border-slate-300'
                  }`}
                >
                  {isSelected && <div className="w-2 h-2 bg-white rounded-full" />}
                </div>
                <span className="text-sm font-bold text-slate-700 w-6">
                  {String.fromCharCode(65 + index)}.
                </span>
                <span className={`text-sm flex-1 ${isSelected ? 'font-semibold text-indigo-900' : 'text-slate-700'}`}>
                  {option.text}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={handlePrevious}
          disabled={currentQuestion === 0}
          className="btn-ghost disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Previous
        </button>

        <div className="flex gap-2">
          {questions.map((_, index) => (
            <button
              key={index}
              type="button"
              onClick={() => setCurrentQuestion(index)}
              className={`w-3 h-3 rounded-full transition-all ${
                index === currentQuestion
                  ? 'bg-indigo-600 w-8'
                  : answers[questions[index]._id]
                  ? 'bg-green-500'
                  : 'bg-slate-300'
              }`}
            />
          ))}
        </div>

        {currentQuestion === questions.length - 1 ? (
          <button
            type="button"
            onClick={handleSubmit}
            className="btn-primary"
          >
            Submit Answers
          </button>
        ) : (
          <button
            type="button"
            onClick={handleNext}
            className="btn-primary"
          >
            Next
          </button>
        )}
      </div>
    </div>
  );
}