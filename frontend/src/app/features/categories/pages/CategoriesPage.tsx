import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Icon, Input } from '../../../shared/components';
import { useLoadCategories } from '../hooks/useLoadCategories';
import { useCategoryStore } from '../store/useCategoryStore';
import { categoryService } from '../services/categoryService';
import { CategoryCard } from '../components/CategoryCard';
import { useSpaceStore } from '../../spaces/store/useSpaceStore';
import type { CategoryType, CategoryStatus } from '../types';

export default function CategoriesPage() {
  const navigate = useNavigate();
  const currentSpace = useSpaceStore((state) => state.currentSpace);
  const { categories, loading, error, setError } = useCategoryStore();

  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<CategoryType | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<CategoryStatus | 'all'>('all');

  useLoadCategories();

  const handleDelete = async (id: number) => {
    try {
      await categoryService.deleteCategory(id);
      // Remove from local state
      const updated = categories.filter((cat) => cat.id !== id);
      useCategoryStore.getState().setCategories(updated);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to delete category';
      setError(message);
    }
  };

  const filteredCategories = categories.filter((cat) => {
    const matchesSearch = cat.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = typeFilter === 'all' || cat.type === typeFilter;
    const matchesStatus = statusFilter === 'all' || cat.status === statusFilter;

    return matchesSearch && matchesType && matchesStatus;
  });

  if (!currentSpace) {
    return (
      <div className="bg-[#F8FAF9] min-h-screen p-[16px] md:p-[32px]">
        <div className="text-center py-[64px]">
          <p className="text-[16px] text-[#6B746D]">Select a space to view categories</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#F8FAF9] min-h-screen p-[16px] md:p-[32px]">
      <div className="max-w-[1440px] mx-auto">
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-[16px] mb-[32px]">
          <div>
            <h1 className="text-[28px] font-semibold text-[#17201B]">
              Categories
            </h1>
            <p className="text-[13px] text-[#6B746D] mt-[8px]">
              Organize your transactions {currentSpace.name}
            </p>
          </div>

          <Button
            variant="primary"
            onClick={() => navigate('/categories/new')}
            className="w-full md:w-auto"
          >
            <Icon name="plus" size={18} className="mr-[8px]" />
            New Category
          </Button>
        </div>

        {/* Error State */}
        {error && (
          <div className="bg-[#FEE2E2] border border-[#FECACA] rounded-[12px] p-[16px] mb-[24px] flex items-start justify-between gap-[12px]">
            <div>
              <p className="text-[14px] font-medium text-[#991B1B]">{error}</p>
            </div>
            <button
              onClick={() => setError(null)}
              className="text-[#991B1B] hover:opacity-70 transition-opacity flex-shrink-0"
            >
              <Icon name="close" size={16} />
            </button>
          </div>
        )}

        {/* Filters */}
        <div className="bg-white border border-[#E5E7EB] rounded-[12px] p-[16px] mb-[24px] space-y-[12px] md:flex md:gap-[12px] md:space-y-0">
          <div className="flex-1 relative">
            <Input
              placeholder="Search categories..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1 pl-[36px]"
              type="text"
            />
            <Icon name="search" size={16} className="absolute left-[12px] top-1/2 transform -translate-y-1/2 text-[#6B746D]" />
          </div>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as CategoryType | 'all')}
            className="px-[12px] py-[8px] border border-[#E5E7EB] rounded-[8px] text-[14px] text-[#17201B] bg-white hover:border-[#D1D5DB] transition-colors"
          >
            <option value="all">All Types</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as CategoryStatus | 'all')}
            className="px-[12px] py-[8px] border border-[#E5E7EB] rounded-[8px] text-[14px] text-[#17201B] bg-white hover:border-[#D1D5DB] transition-colors"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="archived">Archived</option>
            <option value="closed">Closed</option>
          </select>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-[16px]">
            {[...Array(6)].map((_, i) => (
              <div
                key={i}
                className="bg-white border border-[#E5E7EB] rounded-[12px] p-[16px] h-[180px] animate-pulse"
              >
                <div className="h-[20px] bg-[#E5E7EB] rounded w-2/3 mb-[12px]" />
                <div className="h-[16px] bg-[#E5E7EB] rounded w-1/3 mb-[12px]" />
                <div className="space-y-[8px]">
                  <div className="h-[14px] bg-[#E5E7EB] rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Categories Grid */}
        {!loading && filteredCategories.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-[16px]">
            {filteredCategories.map((category) => (
              <CategoryCard
                key={category.id}
                category={category}
                onDelete={handleDelete}
                onEdit={(id) => navigate(`/categories/${id}`)}
              />
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && filteredCategories.length === 0 && categories.length === 0 && (
          <div className="bg-white border border-[#E5E7EB] rounded-[12px] p-[64px] text-center">
            <Icon name="inbox" size={48} className="mx-auto mb-[16px] text-[#D1D5DB]" />
            <h2 className="text-[18px] font-semibold text-[#17201B] mb-[8px]">
              No categories yet
            </h2>
            <p className="text-[14px] text-[#6B746D] mb-[24px]">
              Create your first category to organize transactions
            </p>
            <Button
              variant="primary"
              onClick={() => navigate('/categories/new')}
            >
              <Icon name="plus" size={18} className="mr-[8px]" />
              Create Category
            </Button>
          </div>
        )}

        {/* No Results State */}
        {!loading && filteredCategories.length === 0 && categories.length > 0 && (
          <div className="bg-white border border-[#E5E7EB] rounded-[12px] p-[64px] text-center">
            <Icon name="search" size={48} className="mx-auto mb-[16px] text-[#D1D5DB]" />
            <h2 className="text-[18px] font-semibold text-[#17201B] mb-[8px]">
              No categories match your filters
            </h2>
            <p className="text-[14px] text-[#6B746D]">
              Try adjusting your search or filters
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
