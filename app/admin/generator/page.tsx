'use client';

import { useState } from 'react';
import { generateVsContent, saveVsContent, type VsContent } from './actions';

export default function GeneratorPage() {
  const [topic, setTopic] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [generatedData, setGeneratedData] = useState<VsContent | null>(null);
  const [message, setMessage] = useState('');

  const handleGenerate = async () => {
    if (!topic) return;
    setIsLoading(true);
    setMessage('');
    try {
      const data = await generateVsContent(topic);
      setGeneratedData(data);
    } catch (error) {
      console.error(error);
      setMessage('Error generating content');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    if (!generatedData) return;
    setIsLoading(true);
    try {
      const result = await saveVsContent(generatedData);
      if (result.success) {
        setMessage('Successfully saved!');
        setGeneratedData(null);
        setTopic('');
      } else {
        setMessage('Failed to save.');
      }
    } catch (error) {
      console.error(error);
      setMessage('Error saving content');
    } finally {
      setIsLoading(false);
    }
  };

  const updateField = (path: string, value: any) => {
    if (!generatedData) return;
    const newData = { ...generatedData };

    // Simple path traversal for updates (e.g. "title", "content.intro", "content.side_A.name")
    const parts = path.split('.');
    let current: any = newData;
    for (let i = 0; i < parts.length - 1; i++) {
      current = current[parts[i]];
    }
    current[parts[parts.length - 1]] = value;

    setGeneratedData(newData);
  };

  const updateArgument = (side: 'side_A' | 'side_B', index: number, value: string) => {
    if (!generatedData) return;
    const newData = { ...generatedData };
    newData.content[side].arguments[index] = value;
    setGeneratedData(newData);
  };

  const updateComment = (index: number, field: string, value: any) => {
    if (!generatedData) return;
    const newData = { ...generatedData };
    (newData.comments[index] as any)[field] = value;
    setGeneratedData(newData);
  };

  return (
    <div className="p-8 max-w-4xl mx-auto font-sans">
      <h1 className="text-3xl font-bold mb-6">AI Content Generator</h1>

      {/* Input Section */}
      <div className="flex gap-4 mb-8">
        <input
          type="text"
          className="flex-1 p-3 border rounded shadow-sm text-black"
          placeholder="Enter a topic (e.g., Galaxy vs iPhone)"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
        />
        <button
          onClick={handleGenerate}
          disabled={isLoading || !topic}
          className="bg-blue-600 text-white px-6 py-3 rounded hover:bg-blue-700 disabled:bg-gray-400"
        >
          {isLoading ? 'Generating...' : 'Generate'}
        </button>
      </div>

      {message && <div className="mb-4 p-3 bg-gray-100 rounded text-black">{message}</div>}

      {/* Editor Section */}
      {generatedData && (
        <div className="bg-white p-6 rounded shadow border space-y-6 text-black">

          <div>
            <label className="block font-bold mb-1">Title</label>
            <input
              type="text"
              className="w-full p-2 border rounded"
              value={generatedData.title}
              onChange={(e) => updateField('title', e.target.value)}
            />
          </div>

          <div>
            <label className="block font-bold mb-1">Category</label>
            <input
              type="text"
              className="w-full p-2 border rounded"
              value={generatedData.category}
              onChange={(e) => updateField('category', e.target.value)}
            />
          </div>

          <div className="p-4 bg-gray-50 rounded border">
            <h2 className="font-bold text-lg mb-2">Content</h2>

            <div className="mb-4">
              <label className="block text-sm font-semibold mb-1">Intro</label>
              <textarea
                className="w-full p-2 border rounded"
                rows={2}
                value={generatedData.content.intro}
                onChange={(e) => updateField('content.intro', e.target.value)}
              />
            </div>

            <div className="grid grid-cols-2 gap-4 mb-4">
              {/* Side A */}
              <div className="p-3 border rounded bg-blue-50">
                <label className="block text-sm font-semibold mb-1">Side A Name</label>
                <input
                  type="text"
                  className="w-full p-2 border rounded mb-2"
                  value={generatedData.content.side_A.name}
                  onChange={(e) => updateField('content.side_A.name', e.target.value)}
                />
                <label className="block text-sm font-semibold mb-1">Arguments</label>
                {generatedData.content.side_A.arguments.map((arg, idx) => (
                  <input
                    key={idx}
                    type="text"
                    className="w-full p-2 border rounded mb-1 text-sm"
                    value={arg}
                    onChange={(e) => updateArgument('side_A', idx, e.target.value)}
                  />
                ))}
              </div>

              {/* Side B */}
              <div className="p-3 border rounded bg-red-50">
                <label className="block text-sm font-semibold mb-1">Side B Name</label>
                <input
                  type="text"
                  className="w-full p-2 border rounded mb-2"
                  value={generatedData.content.side_B.name}
                  onChange={(e) => updateField('content.side_B.name', e.target.value)}
                />
                <label className="block text-sm font-semibold mb-1">Arguments</label>
                {generatedData.content.side_B.arguments.map((arg, idx) => (
                  <input
                    key={idx}
                    type="text"
                    className="w-full p-2 border rounded mb-1 text-sm"
                    value={arg}
                    onChange={(e) => updateArgument('side_B', idx, e.target.value)}
                  />
                ))}
              </div>
            </div>

            <div className="mb-2">
              <label className="block text-sm font-semibold mb-1">Closing</label>
              <textarea
                className="w-full p-2 border rounded"
                rows={2}
                value={generatedData.content.closing}
                onChange={(e) => updateField('content.closing', e.target.value)}
              />
            </div>
          </div>

          <div className="p-4 bg-gray-50 rounded border">
            <h2 className="font-bold text-lg mb-2">Simulated Comments</h2>
            {generatedData.comments.map((comment, idx) => (
              <div key={idx} className="mb-3 p-2 border rounded bg-white">
                <div className="flex gap-2 mb-1">
                  <input
                    className="w-1/4 p-1 border rounded text-xs"
                    value={comment.user_id}
                    onChange={(e) => updateComment(idx, 'user_id', e.target.value)}
                  />
                   <select
                    className="w-1/4 p-1 border rounded text-xs"
                    value={comment.type}
                    onChange={(e) => updateComment(idx, 'type', e.target.value)}
                  >
                    <option value="Side_A">Side A</option>
                    <option value="Side_B">Side B</option>
                    <option value="Neutral">Neutral</option>
                    <option value="Skeptic">Skeptic</option>
                  </select>
                  <input
                    type="number"
                    className="w-1/6 p-1 border rounded text-xs"
                    placeholder="Likes"
                    value={comment.likes}
                    onChange={(e) => updateComment(idx, 'likes', parseInt(e.target.value))}
                  />
                </div>
                <textarea
                  className="w-full p-2 border rounded text-sm"
                  rows={2}
                  value={comment.text}
                  onChange={(e) => updateComment(idx, 'text', e.target.value)}
                />
              </div>
            ))}
          </div>

          <button
            onClick={handleSave}
            disabled={isLoading}
            className="w-full bg-green-600 text-white font-bold py-4 rounded hover:bg-green-700 text-lg"
          >
            {isLoading ? 'Saving...' : 'Publish / Save'}
          </button>
        </div>
      )}
    </div>
  );
}
