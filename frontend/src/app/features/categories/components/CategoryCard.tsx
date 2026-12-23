import { useState } from 'react';
import { Button, Icon } from '../../../shared/components';
import type { Category } from '../types';

interface CategoryCardProps {
  category: Category;
  onDelete?: (id: number) => Promise<void>;
  onEdit?: (id: number) => void;
}

export const CategoryCard: React.FC<CategoryCardProps> = ({
  category,
  onDelete,
  onEdit,
}) => {
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    if (!onDelete) return;

    if (!confirm(`Delete category "${category.name}"?`)) {
      return;
    }

    setIsDeleting(true);
    try {
      await onDelete(category.id);
    } catch (error) {
      console.error('Failed to delete category:', error);
    } finally {
      setIsDeleting(false);
    }
  };

  const getTypeColor = () => {
    return category.type === 'expense' ? '#DC2626' : '#16A34A';
  };

  const getTypeLabel = () => {
    return category.type === 'expense' ? 'Expense' : 'Income';
  };

  const getStatusColor = () => {
    switch (category.status) {
      case 'active':
        return '#16A34A';
      case 'archived':
        return '#6B746D';
      case 'closed':
        return '#6B746D';
      default:
        return '#6B746D';
    }
  };

  return (
    <div className="bg-white border border-[#E5E7EB] rounded-[12px] p-[16px] hover:shadow-sm transition-shadow">
      <div className="flex items-start justify-between gap-[12px]">
        <div className="flex-1 min-w-0">
          <h3 className="text-[14px] font-semibold text-[#17201B] truncate">
            {category.name}
          </h3>

          <div className="flex items-center gap-[8px] mt-[8px]">
            <span
              className="inline-flex items-center px-[8px] py-[4px] rounded-[6px] text-[11px] font-medium text-white"
              style={{ backgroundColor: getTypeColor() }}
            >
              {getTypeLabel()}
            </span>

            <span
              className="inline-flex items-center px-[8px] py-[4px] rounded-[6px] text-[11px] font-medium text-white"
              style={{ backgroundColor: getStatusColor() }}
            >
              {category.status.charAt(0).toUpperCase() + category.status.slice(1)}
            </span>
          </div>

          <p className="text-[12px] text-[#6B746D] mt-[8px]">
            Created {new Date(category.createdAt).toLocaleDateString()}
          </p>
        </div>

        <div className="flex gap-[8px]">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => onEdit?.(category.id)}
            disabled={isDeleting}
            title="Edit category"
          >
            <Icon name="pencil" size={16} />
          </Button>
          <Button
            variant="destructive"
            size="sm"
            onClick={handleDelete}
            isLoading={isDeleting}
            disabled={isDeleting}
            title="Delete category"
          >
            <Icon name="trash" size={16} />
          </Button>
        </div>
      </div>
    </div>
  );
};
