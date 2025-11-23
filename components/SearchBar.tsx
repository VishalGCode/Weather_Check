import React, { useState } from 'react';
import { Search } from 'lucide-react';

interface SearchBarProps {
    onSearch: (location: string) => void;
    loading: boolean;
}

const SearchBar: React.FC<SearchBarProps> = ({ onSearch, loading }) => {
    const [query, setQuery] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (query.trim()) {
            onSearch(query.trim());
        }
    };

    return (
        <form onSubmit={handleSubmit} className="relative w-full sm:w-72">
            <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search for a city..."
                disabled={loading}
                className="w-full bg-white/10 backdrop-blur-md border border-white/20 rounded-full py-2 pl-4 pr-10 text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-cyan-400 transition-all duration-300"
            />
            <button
                type="submit"
                disabled={loading}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-full text-white/80 hover:bg-white/20 transition-colors duration-300 disabled:opacity-50"
                aria-label="Search"
            >
                <Search className="w-5 h-5" />
            </button>
        </form>
    );
};

export default SearchBar;
