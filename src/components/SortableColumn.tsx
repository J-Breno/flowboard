'use client'

import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import ColumnComponent from './Column'
import { Column } from '@/types'

interface SortableColumnProps {
  column: Column
  onUpdateColumns: (columns: Column[] | ((prev: Column[]) => Column[])) => void
  onDeleteColumn: (columnId: string) => void
}

export default function SortableColumn({ column, onUpdateColumns, onDeleteColumn }: SortableColumnProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ 
    id: column.id,
    data: {
      type: 'column',
    }
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={`w-full md:w-72 lg:w-80 ${isDragging ? 'opacity-50' : ''}`}
    >
      <ColumnComponent 
        column={column} 
        onUpdateColumns={onUpdateColumns} 
        onDeleteColumn={onDeleteColumn}
      />
    </div>
  )
}