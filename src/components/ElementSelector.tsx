import React, { useEffect, useRef, useState } from 'react'

interface ElementSelectorProps {
  onSelect: (element: any) => void
  onStop: () => void
}

interface ElementInfo {
  tagName: string
  className: string
  id: string
  path: string
  rect: DOMRect
  element: Element
}

const ElementSelector: React.FC<ElementSelectorProps> = ({ onSelect, onStop }) => {
  const [hoveredElement, setHoveredElement] = useState<HTMLElement | null>(null)
  const overlayRef = useRef<HTMLDivElement>(null)
  const infoRef = useRef<HTMLDivElement>(null)

  // 生成元素路径
  const getElementPath = (element: Element): string => {
    const path: string[] = []
    let current = element
    
    while (current && current.nodeType === Node.ELEMENT_NODE) {
      let selector = current.tagName.toLowerCase()
      
      if (current.id) {
        selector += `#${current.id}`
      } else if (current.className) {
        selector += `.${current.className.trim().replace(/\s+/g, '.')}`
      }
      
      path.unshift(selector)
      current = current.parentElement!
    }
    
    return path.join(' > ')
  }

  // 创建高亮覆盖层
  const createHighlight = (element: HTMLElement) => {
    const rect = element.getBoundingClientRect()
    const overlay = overlayRef.current
    
    if (overlay) {
      overlay.style.left = `${rect.left + window.scrollX}px`
      overlay.style.top = `${rect.top + window.scrollY}px`
      overlay.style.width = `${rect.width}px`
      overlay.style.height = `${rect.height}px`
      overlay.style.display = 'block'
    }

    // 更新信息提示
    const info = infoRef.current
    if (info) {
      info.style.left = `${rect.left + window.scrollX}px`
      info.style.top = `${rect.top + window.scrollY - 30}px`
      info.style.display = 'block'
      info.innerHTML = `
        <strong>${element.tagName.toLowerCase()}</strong>
        ${element.id ? `#${element.id}` : ''}
        ${element.className ? `.${element.className}` : ''}
      `
    }
  }

  // 隐藏高亮
  const hideHighlight = () => {
    if (overlayRef.current) {
      overlayRef.current.style.display = 'none'
    }
    if (infoRef.current) {
      infoRef.current.style.display = 'none'
    }
  }

  // 处理鼠标移动
  const handleMouseMove = (event: MouseEvent) => {
    event.preventDefault()
    event.stopPropagation()
    
    const element = event.target as HTMLElement
    if (!element || element === document.documentElement || element === document.body) {
      hideHighlight()
      return
    }

    // 过滤掉选择器本身的元素
    if (element.closest('.ai-element-selector')) {
      return
    }

    setHoveredElement(element)
    createHighlight(element)
  }

  // 处理元素点击
  const handleClick = (event: MouseEvent) => {
    event.preventDefault()
    event.stopPropagation()
    
    const element = event.target as HTMLElement
    if (!element || element.closest('.ai-element-selector')) {
      return
    }

    const elementInfo: ElementInfo = {
      tagName: element.tagName.toLowerCase(),
      className: element.className || '',
      id: element.id || '',
      path: getElementPath(element),
      rect: element.getBoundingClientRect(),
      element: element,
    }

    onSelect(elementInfo)
    onStop()
  }

  // 处理键盘事件
  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      onStop()
    }
  }

  useEffect(() => {
    document.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('click', handleClick, true)
    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('click', handleClick, true)
      document.removeEventListener('keydown', handleKeyDown)
      hideHighlight()
    }
  }, [])

  return (
    <div className="ai-element-selector">
      <div
        ref={overlayRef}
        className="ai-element-highlight"
        style={{ display: 'none' }}
      />
      <div
        ref={infoRef}
        className="ai-element-info"
        style={{ display: 'none' }}
      />
      <div
        style={{
          position: 'fixed',
          top: 20,
          left: '50%',
          transform: 'translateX(-50%)',
          background: '#1890ff',
          color: 'white',
          padding: '8px 16px',
          borderRadius: '4px',
          zIndex: 10001,
          fontSize: '14px',
        }}
      >
        点击选择元素，按 ESC 取消
      </div>
    </div>
  )
}

export default ElementSelector