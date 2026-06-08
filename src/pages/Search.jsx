import { Car } from '@/api/db';

import React, { useState, useEffect, useCallback } from 'react';

import { Search as SearchIcon, CarIcon } from 'lucide-react';
import CarCard from '@/components/CarCard';
import { debounce } from 'lodash';

export default function Search() {
  const [query, setQuery] = useState('');
  const [allCars, setAllCars] = useState([]);
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    Car.list('-created_at', 500).then(setAllCars);
  }, []);

  const doSearch = useCallback(
    debounce((q, cars) => {
      if (!q.trim()) { setResults([]); setSearching(false); return; }
      const lower = q.toLowerCase();
      const found = cars.filter(car =>
        car.customer_name?.toLowerCase().includes(lower) ||
        car.customer_phone?.includes(q) ||
        car.plate_number?.toLowerCase().includes(lower) ||
        car.car_type?.toLowerCase().includes(lower) ||
        car.model?.toLowerCase().includes(lower) ||
        car.color?.toLowerCase().includes(lower)
      );
      setResults(found);
      setSearching(false);
    }, 300),
    []
  );

  const handleChange = (q) => {
    setQuery(q);
    setSearching(true);
    doSearch(q, allCars);
  };

  return (
    <div className="px-4 pt-5 pb-6">
      <h1 className="text-xl font-black text-foreground mb-5">البحث</h1>

      {/* Search Input */}
      <div className="relative mb-5">
        <SearchIcon className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
        <input
          type="text"
          value={query}
          onChange={e => handleChange(e.target.value)}
          placeholder="ابحث باسم العميل، رقم الجوال، اللوحة..."
          autoFocus
          className="w-full h-14 rounded-2xl border border-input bg-card pr-12 pl-4 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring shadow-sm"
        />
      </div>

      {/* Search Hints */}
      {!query && (
        <div className="text-center py-12">
          <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-4">
            <SearchIcon className="w-8 h-8 text-muted-foreground" />
          </div>
          <p className="text-muted-foreground text-sm">ابحث عن سيارة بأي معلومة</p>
          <div className="flex flex-wrap justify-center gap-2 mt-4">
            {['اسم العميل', 'رقم الجوال', 'رقم اللوحة', 'نوع السيارة', 'الموديل'].map(hint => (
              <span key={hint} className="text-xs bg-muted text-muted-foreground px-3 py-1.5 rounded-full">{hint}</span>
            ))}
          </div>
        </div>
      )}

      {/* Loading */}
      {searching && query && (
        <div className="text-center py-8">
          <div className="w-6 h-6 border-2 border-muted border-t-primary rounded-full animate-spin mx-auto" />
        </div>
      )}

      {/* Results */}
      {!searching && query && (
        <div>
          <p className="text-sm text-muted-foreground mb-3">
            {results.length > 0 ? `${results.length} نتيجة` : 'لا توجد نتائج'}
          </p>
          {results.length === 0 ? (
            <div className="text-center py-10">
              <CarIcon className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground text-sm">لم يتم العثور على سيارة مطابقة</p>
            </div>
          ) : (
            <div className="space-y-3">
              {results.map(car => (
                <CarCard key={car.id} car={car} />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
