import { useState } from 'react';
import { Plus, Trash2, Check, X, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';

export default function QuestionBuilder({ questions, onAdd, onUpdate, onRemove }) {
  const [editingQuestion, setEditingQuestion] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const [formData, setFormData] = useState({
    question: '',
    type: 'multiple_choice',
    options: [
      { text: '', isCorrect: false },
      { text: '', isCorrect: false },
    ],
    explanation: '',
    points: 1,
  });

  const resetForm = () => {
    setFormData({
      question: '',
      type: 'multiple_choice',
      options: [
        { text: '', isCorrect: false },
        { text: '', isCorrect: false },
      ],
      explanation: '',
      points: 1,
    });
    setEditingQuestion(null);
    setShowForm(false);
  };

  const handleAddOption = () => {
    if (formData.options.length >= 6) {
      toast.error('Maximum 6 options allowed');
      return;
    }
    setFormData({
      ...formData,
      options: [...formData.options, { text: '', isCorrect: false }],
    });
  };

  const handleRemoveOption = (index) => {
    if (formData.options.length <= 2) {
      toast.error('Minimum 2 options required');
      return;
    }
    const newOptions = formData.options.filter((_, i) => i !== index);
    setFormData({ ...formData, options: newOptions });
  };

  const handleOptionChange = (index, field, value) => {
    const newOptions = [...formData.options];
    newOptions[index][field] = value;
    setFormData({ ...formData, options: newOptions });
  };

  const handleToggleCorrect = (index) => {
    const newOptions = formData.options.map((opt, i) => ({
      ...opt,
      isCorrect: i === index,
    }));
    setFormData({ ...formData, options: newOptions });
  };

  const validateQuestion = () => {
    if (!formData.question.trim()) {
      toast.error('Question text is required');
      return false;
    }

    if (formData.options.length < 2) {
      toast.error('At least 2 options are required');
      return false;
    }

    const hasEmptyOptions = formData.options.some(opt => !opt.text.trim());
    if (hasEmptyOptions) {
      toast.error('All options must have text');
      return false;
    }

    const hasCorrectAnswer = formData.options.some(opt => opt.isCorrect);
    if (!hasCorrectAnswer) {
      toast.error('Please mark at least one correct answer');
      return false;
    }

    return true;
  };

  const handleSave = () => {
    if (!validateQuestion()) return;

    if (editingQuestion) {
      onUpdate(editingQuestion._id, formData);
    } else {
      onAdd(formData);
    }
    resetForm();
  };

  const handleEdit = (question) => {
    setFormData({
      question: question.question,
      type: question.type,
      options: question.options.map(opt => ({
        text: opt.text,
        isCorrect: opt.isCorrect,
      })),
      explanation: question.explanation || '',
      points: question.points || 1,
    });
    setEditingQuestion(question);
    setShowForm(true);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-slate-900 text-lg">Practice Questions</h3>
        {!showForm && (
          <button
            type="button"
            onClick={() => setShowForm(true)}
            className="btn-primary btn-sm"
          >
            <Plus className="w-4 h-4" /> Add Question
          </button>
        )}
      </div>

      {showForm && (
        <div className="p-6 bg-gradient-to-br from-indigo-50 to-purple-50 rounded-xl border-2 border-indigo-200 space-y-4">
          <div className="flex items-center justify-between mb-4">
            <h4 className="font-bold text-slate-900">
              {editingQuestion ? 'Edit Question' : 'New Question'}
            </h4>
            <button
              type="button"
              onClick={resetForm}
              className="text-slate-400 hover:text-slate-600 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div>
            <label className="label">Question *</label>
            <textarea
              value={formData.question}
              onChange={(e) => setFormData({ ...formData, question: e.target.value })}
              className="input"
              rows={3}
              placeholder="Enter your question here..."
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Type</label>
              <select
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                className="input"
              >
                <option value="multiple_choice">Multiple Choice</option>
                <option value="true_false">True/False</option>
              </select>
            </div>
            <div>
              <label className="label">Points</label>
              <input
                type="number"
                min="1"
                max="10"
                value={formData.points}
                onChange={(e) => setFormData({ ...formData, points: parseInt(e.target.value) || 1 })}
                className="input"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="label mb-0">Answer Options *</label>
              <button
                type="button"
                onClick={handleAddOption}
                className="btn-ghost btn-sm"
                disabled={formData.options.length >= 6}
              >
                <Plus className="w-4 h-4" /> Add Option
              </button>
            </div>

            <div className="space-y-3">
              {formData.options.map((option, index) => (
                <div key={index} className="flex items-start gap-3 p-3 bg-white rounded-lg border-2 border-slate-200 hover:border-indigo-300 transition-colors">
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleToggleCorrect(index)}
                      className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
                        option.isCorrect
                          ? 'bg-green-500 border-green-600'
                          : 'border-slate-300 hover:border-green-400'
                      }`}
                    >
                      {option.isCorrect && <Check className="w-4 h-4 text-white" />}
                    </button>
                    <span className="text-sm font-bold text-slate-700">
                      {String.fromCharCode(65 + index)}
                    </span>
                  </div>

                  <input
                    type="text"
                    value={option.text}
                    onChange={(e) => handleOptionChange(index, 'text', e.target.value)}
                    className="input flex-1"
                    placeholder={`Option ${String.fromCharCode(65 + index)}`}
                  />

                  {formData.options.length > 2 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveOption(index)}
                      className="text-red-500 hover:text-red-700 hover:bg-red-50 p-1.5 rounded-lg transition-all"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            <div className="flex items-start gap-2 mt-3 p-3 bg-blue-50 rounded-lg border border-blue-200">
              <AlertCircle className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
              <p className="text-xs text-blue-700 font-medium">
                Click the circle to mark the correct answer. Only one option can be correct.
              </p>
            </div>
          </div>

          <div>
            <label className="label">Explanation (Optional)</label>
            <textarea
              value={formData.explanation}
              onChange={(e) => setFormData({ ...formData, explanation: e.target.value })}
              className="input"
              rows={2}
              placeholder="Explain why this is the correct answer..."
            />
          </div>

          <div className="flex gap-3 pt-4 border-t border-indigo-200">
            <button
              type="button"
              onClick={handleSave}
              className="btn-primary flex-1"
            >
              {editingQuestion ? 'Update Question' : 'Add Question'}
            </button>
            <button
              type="button"
              onClick={resetForm}
              className="btn-ghost flex-1"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {questions.length === 0 ? (
        <div className="text-center py-12 text-slate-500 font-semibold bg-slate-50 rounded-xl border-2 border-dashed border-slate-300">
          No questions yet. Click "Add Question" to create one.
        </div>
      ) : (
        <div className="space-y-3">
          {questions.map((question, index) => (
            <div
              key={question._id || index}
              className="p-5 bg-white rounded-xl border-2 border-slate-200 hover:border-indigo-300 transition-all duration-300 group"
            >
              <div className="flex items-start justify-between gap-4 mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="px-3 py-1 bg-indigo-100 text-indigo-700 rounded-lg text-sm font-bold">
                      Q{index + 1}
                    </span>
                    <span className="text-xs text-slate-500 font-medium">
                      {question.points} {question.points === 1 ? 'point' : 'points'}
                    </span>
                  </div>
                  <p className="font-semibold text-slate-900 leading-relaxed">
                    {question.question}
                  </p>
                </div>
                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    type="button"
                    onClick={() => handleEdit(question)}
                    className="text-indigo-600 hover:text-indigo-800 hover:bg-indigo-50 p-2 rounded-lg transition-all"
                    title="Edit"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemove(question._id)}
                    className="text-red-600 hover:text-red-800 hover:bg-red-50 p-2 rounded-lg transition-all"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                {question.options.map((option, optIndex) => (
                  <div
                    key={option._id || optIndex}
                    className={`flex items-center gap-3 p-3 rounded-lg border-2 transition-all ${
                      option.isCorrect
                        ? 'bg-green-50 border-green-300'
                        : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <div
                      className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 ${
                        option.isCorrect
                          ? 'bg-green-500 border-green-600'
                          : 'border-slate-300'
                      }`}
                    >
                      {option.isCorrect && <Check className="w-4 h-4 text-white" />}
                    </div>
                    <span className="text-sm font-bold text-slate-700 w-6">
                      {String.fromCharCode(65 + optIndex)}.
                    </span>
                    <span className={`text-sm flex-1 ${option.isCorrect ? 'font-semibold text-green-900' : 'text-slate-700'}`}>
                      {option.text}
                    </span>
                  </div>
                ))}
              </div>

              {question.explanation && (
                <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
                  <p className="text-xs font-bold text-blue-900 mb-1">Explanation:</p>
                  <p className="text-sm text-blue-800">{question.explanation}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}