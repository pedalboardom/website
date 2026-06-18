import { render, screen } from '@testing-library/react'
import { ConditionBadge } from '@/components/ConditionBadge'

describe('ConditionBadge', () => {
  it('renders the condition text', () => {
    render(<ConditionBadge condition="Excellent" />)
    expect(screen.getByText('Excellent')).toBeInTheDocument()
  })

  it('renders nothing when condition is null', () => {
    const { container } = render(<ConditionBadge condition={null} />)
    expect(container).toBeEmptyDOMElement()
  })

  it('applies the correct color for Mint', () => {
    render(<ConditionBadge condition="Mint" />)
    expect(screen.getByTestId('condition-badge')).toHaveClass('bg-emerald-500')
  })

  it('applies the correct color for Good', () => {
    render(<ConditionBadge condition="Good" />)
    expect(screen.getByTestId('condition-badge')).toHaveClass('bg-yellow-500')
  })

  it('applies a fallback color for unknown conditions', () => {
    render(<ConditionBadge condition="Unknown" />)
    expect(screen.getByTestId('condition-badge')).toHaveClass('bg-gray-600')
  })
})
