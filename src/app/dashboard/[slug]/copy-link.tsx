"use client";

import { useState } from "react";

interface Props {
  link: string;
}

export default function CopyLink({ link }: Props) {
  const [copied, setCopied] = useState(false);

  function handleCopy() {
    navigator.clipboard.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="flex items-center gap-2">
      <code className="flex-1 bg-white px-4 py-2.5 rounded-lg border border-gray-200 text-sm text-violet-600 truncate">
        {link}
      </code>
      <button
        onClick={handleCopy}
        className="px-4 py-2.5 bg-violet-600 hover:bg-violet-700 text-white text-sm font-medium rounded-lg transition cursor-pointer whitespace-nowrap"
      >
        {copied ? "Copié ✓" : "Copier"}
      </button>
    </div>
  );
}
