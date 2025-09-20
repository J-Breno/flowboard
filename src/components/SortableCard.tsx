'use client'

import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import CardItem from './CardItem'
import { Card } from '@/types'

interface SortableCardProps {
  card: Card
  index: number
  onUpdateCard?: (cardId: string, updates: Partial<Card>) => void
  onDeleteCard?: (cardId: string) => void
}

export default function SortableCard({ card, index, onUpdateCard, onDeleteCard }: SortableCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ 
    id: card.id,
    data: {
      type: 'card',
      card,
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
      className={isDragging ? 'opacity-50' : ''}
    >
      <CardItem 
        card={card} 
        index={index} 
        dragHandleProps={listeners} 
        onUpdateCard={onUpdateCard}
        onDeleteCard={onDeleteCard}
      />
    </div>
  )
}