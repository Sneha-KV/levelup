'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'

interface AccessibilityTreeVizProps {
  component: string
  assistiveTech: string
  showA11yTree: boolean
  showFocusOrder: boolean
}

const COMPONENT_TREES: Record<string, { dom: string[]; a11y: string[]; focusOrder: number[] }> = {
  'modal-dialog': {
    dom: ['<div role="dialog">', '  <h2>Confirm Action</h2>', '  <p>Are you sure?</p>', '  <button>Cancel</button>', '  <button>Confirm</button>', '</div>'],
    a11y: ['dialog "Confirm Action"', '  heading level 2', '  static text', '  button "Cancel"', '  button "Confirm"'],
    focusOrder: [1, 0, 0, 2, 3],
  },
  'combobox': {
    dom: ['<input role="combobox">', '<ul role="listbox">', '  <li role="option">React</li>', '  <li role="option">Vue</li>', '  <li role="option">Angular</li>', '</ul>'],
    a11y: ['combobox "Search frameworks"', '  listbox', '    option "React"', '    option "Vue"', '    option "Angular"'],
    focusOrder: [1, 0, 2, 3, 4],
  },
  'tab-panel': {
    dom: ['<div role="tablist">', '  <button role="tab">Tab 1</button>', '  <button role="tab">Tab 2</button>', '</div>', '<div role="tabpanel">Content</div>'],
    a11y: ['tablist', '  tab "Tab 1" selected', '  tab "Tab 2"', 'tabpanel', '  static text "Content"'],
    focusOrder: [0, 1, 2, 0, 3],
  },
  'data-table': {
    dom: ['<table role="grid">', '  <thead><tr><th>Name</th><th>Role</th></tr></thead>', '  <tbody><tr><td>Alice</td><td>Dev</td></tr></tbody>', '</table>'],
    a11y: ['grid "Team Members"', '  rowgroup', '    row', '      columnheader "Name"', '      columnheader "Role"', '  row', '    gridcell "Alice"', '    gridcell "Dev"'],
    focusOrder: [1, 2, 3, 4, 5, 6, 7, 8],
  },
  'form-with-errors': {
    dom: ['<form>', '  <input aria-invalid="true">', '  <div role="alert">Email required</div>', '  <button type="submit">Submit</button>', '</form>'],
    a11y: ['form', '  textbox "Email" invalid', '  alert "Email required"', '  button "Submit"'],
    focusOrder: [0, 1, 0, 2],
  },
}

export function AccessibilityTreeViz({ component, assistiveTech, showA11yTree, showFocusOrder }: AccessibilityTreeVizProps) {
  const [announced, setAnnounced] = useState(false)
  const tree = COMPONENT_TREES[component] || COMPONENT_TREES['modal-dialog']

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <button onClick={() => setAnnounced(true)} className="rounded-lg px-4 py-2 text-sm font-medium bg-green-500/10 text-green-400 hover:bg-green-500/20">
          Simulate {assistiveTech}
        </button>
        <span className="text-xs text-muted-foreground">{component} | {assistiveTech}</span>
      </div>

      <div className="rounded-xl border bg-card/50 p-6 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* DOM */}
          <div>
            <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">DOM Structure</div>
            <div className="rounded-lg border bg-background/50 p-3 font-mono text-xs space-y-0.5">
              {tree.dom.map((line, i) => (
                <motion.div key={i} className={`${showFocusOrder && tree.focusOrder[i] > 0 ? 'text-primary' : 'text-foreground/70'}`}
                  animate={{ opacity: announced ? 1 : 0.6 }} transition={{ delay: i * 0.05 }}>
                  {showFocusOrder && tree.focusOrder[i] > 0 && <span className="inline-block w-4 h-4 text-[9px] text-center rounded-full bg-primary/20 mr-1">{tree.focusOrder[i]}</span>}
                  {line}
                </motion.div>
              ))}
            </div>
          </div>

          {/* A11y Tree */}
          {showA11yTree && (
            <div>
              <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">Accessibility Tree</div>
              <div className="rounded-lg border bg-background/50 p-3 font-mono text-xs space-y-0.5">
                {tree.a11y.map((line, i) => (
                  <motion.div key={i} className="text-emerald-400/80" initial={{ x: -10, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: i * 0.1 }}>
                    {line}
                  </motion.div>
                ))}
              </div>
            </div>
          )}
        </div>

        {announced && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-3 rounded-lg border border-dashed border-blue-500/30 bg-blue-500/5">
            <div className="text-xs text-blue-400 font-medium mb-1">Screen Reader Announcement:</div>
            <div className="text-xs text-foreground/80">
              {component === 'modal-dialog' && '"Confirm Action, dialog. Are you sure? Cancel button. Confirm button."'}
              {component === 'combobox' && '"Search frameworks, combobox, expanded. React, 1 of 3."'}
              {component === 'form-with-errors' && '"Email, edit text, invalid entry. Alert: Email required."'}
              {component === 'tab-panel' && '"Tab 1, selected, tab, 1 of 2."'}
              {component === 'data-table' && '"Team Members, grid. Name, column header. Alice, row 1."'}
            </div>
          </motion.div>
        )}
      </div>

      <div className="rounded-xl border bg-card/50 p-5 space-y-2">
        <h4 className="font-semibold text-sm">Accessibility Patterns</h4>
        <p className="text-sm text-foreground/80">
          The accessibility tree is a parallel structure to the DOM that assistive technologies read. Semantic HTML and ARIA attributes determine how content is announced. Focus management ensures keyboard users can navigate without a mouse.
        </p>
      </div>
    </div>
  )
}
