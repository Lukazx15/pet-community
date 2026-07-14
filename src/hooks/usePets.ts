import { useState, useEffect, useCallback } from 'react';
import { Pet, getErrorMessage } from '../utils/api';
import { PetsRepository } from '../infrastructure/repositories/PetsRepository';

const LIMIT = 12;

interface UsePetsReturn {
  pets: Pet[];
  totalCount: number;
  page: number;
  hasMore: boolean;
  isLoading: boolean;
  searchTerm: string;
  petTypeFilter: string;
  setSearchTerm: (val: string) => void;
  setPetTypeFilter: (val: string) => void;
  setPage: React.Dispatch<React.SetStateAction<number>>;
  handleDeletePet: (id: string) => Promise<void>;
  refetch: () => void;
  toastError: string | null;
  clearToastError: () => void;
}

export function usePets(): UsePetsReturn {
  const [pets, setPets] = useState<Pet[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [petTypeFilter, setPetTypeFilter] = useState('all');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [toastError, setToastError] = useState<string | null>(null);

  // Debounce search
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchTerm), 350);
    return () => clearTimeout(t);
  }, [searchTerm]);

  const fetchPets = useCallback(async (targetPage: number, replace: boolean) => {
    setIsLoading(true);
    try {
      const response = await PetsRepository.getPets(
        targetPage,
        LIMIT,
        petTypeFilter,
        debouncedSearch
      );
      setPets((prev) => (replace ? response.data : [...prev, ...response.data]));
      setHasMore(response.meta.hasMore);
      setTotalCount(response.meta.total);
    } catch (err) {
      setToastError(getErrorMessage(err) || 'ไม่สามารถโหลดข้อมูลสัตว์เลี้ยงได้');
    } finally {
      setIsLoading(false);
    }
  }, [petTypeFilter, debouncedSearch]);

  // Reset to page 1 when filter/search changes
  useEffect(() => {
    setPage(1);
    fetchPets(1, true);
  }, [petTypeFilter, debouncedSearch]); // eslint-disable-line react-hooks/exhaustive-deps

  // Load next page
  useEffect(() => {
    if (page > 1) fetchPets(page, false);
  }, [page]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleDeletePet = async (id: string) => {
    if (!window.confirm('ยืนยันการลบ? การกระทำนี้ไม่สามารถย้อนกลับได้')) return;
    try {
      await PetsRepository.deletePet(id);

      const updateState = () => {
        setPets((prev) => prev.filter((p) => p.id !== id));
        setTotalCount((prev) => Math.max(0, prev - 1));
      };

      if (document.startViewTransition) {
        document.startViewTransition(() => {
          // React state updates are batched, startViewTransition will capture the DOM before and after
          updateState();
        });
      } else {
        updateState();
      }
    } catch (err) {
      setToastError(getErrorMessage(err) || 'ลบไม่สำเร็จ');
    }
  };

  const refetch = () => {
    setPage(1);
    fetchPets(1, true);
  };

  return {
    pets,
    totalCount,
    page,
    hasMore,
    isLoading,
    searchTerm,
    petTypeFilter,
    setSearchTerm,
    setPetTypeFilter,
    setPage,
    handleDeletePet,
    refetch,
    toastError,
    clearToastError: () => setToastError(null),
  };
}
