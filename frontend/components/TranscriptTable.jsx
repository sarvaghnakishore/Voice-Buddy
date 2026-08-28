"use client";

import { useEffect, useState } from "react";
// import { getTranscripts } from "../services/apiClient";

export default function TranscriptTable() {
  // Mock data to match screenshot for initial design verification
  const rows = [
    { title: "Lecture 1", date: "09/04/22", status: "Completed" },
    { title: "Interview Notes", date: "09/05/22", status: "Processing" },
    { title: "Project Meeting", date: "09/06/22", status: "Completed" },
    { title: "Class Discussion", date: "09/07/22", status: "Ready" },
  ];

  /* 
  // Restore later
  useEffect(() => {
    getTranscripts().then(setRows);
  }, []);
  */

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-2xl font-bold text-gray-800">Recent Transcripts</h3>
        <button className="text-sm font-medium text-purple-600 hover:text-purple-800 transition-colors">View All</button>
      </div>

      <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow">
        <table className="w-full text-left border-collapse">
          <thead className="bg-gray-50/50 border-b border-gray-100">
            <tr>
              <th className="py-4 px-6 font-semibold text-sm text-gray-500 uppercase tracking-wider">Title</th>
              <th className="py-4 px-6 font-semibold text-sm text-gray-500 uppercase tracking-wider">Date</th>
              <th className="py-4 px-6 font-semibold text-sm text-gray-500 uppercase tracking-wider">Status</th>
              <th className="py-4 px-6 font-semibold text-sm text-gray-500 uppercase tracking-wider text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {rows.map((row, i) => (
              <tr key={i} className="hover:bg-purple-50/30 transition-colors group">
                <td className="py-4 px-6 text-sm font-bold text-gray-800">{row.title}</td>
                <td className="py-4 px-6 text-sm text-gray-500">{row.date}</td>
                <td className="py-4 px-6 text-sm">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium
                        ${row.status === 'Completed' ? 'bg-green-100 text-green-800' :
                      row.status === 'Processing' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-blue-100 text-blue-800'}`}>
                    {row.status}
                  </span>
                </td>
                <td className="py-4 px-6 text-right">
                  <div className="flex items-center justify-end space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button className="px-3 py-1.5 text-xs font-medium text-purple-700 bg-purple-50 rounded-lg hover:bg-purple-100 transition-colors">
                      View
                    </button>
                    <button className="px-3 py-1.5 text-xs font-medium text-gray-600 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                      Summary
                    </button>
                    <button className="px-3 py-1.5 text-xs font-medium text-gray-600 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                      Download
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
