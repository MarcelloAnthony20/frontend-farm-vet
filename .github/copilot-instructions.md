# Frontend Code Review Guidelines

**IMPORTANT: All code review responses must be written in Portuguese (pt-BR).**

## Project Context
Stack: Vue 3 (TS), Pinia, Vite.

## Architecture Patterns
- Frontend: Composition API, Pinia stores, route lazy loading
- Testing: Vitest, 80%+ coverage for new code

## Security Checklist (CRITICAL)
1. Input validation with Zod
2. XSS prevention: proper escaping in templates
3. Never trust client-side validation alone

## Performance Checklist (MAJOR)
1. Vue: virtual scrolling for lists >100 items, lazy routes
2. Optimize re-renders with computed and memo
3. Lazy load heavy components

## Code Quality (MAJOR)
1. Consistent 2-space indent
2. Strict typing: no 'any' (TS)
3. Tests for new features: Vitest for composables
4. Error handling: try/catch with logging, graceful failures
5. Accessibility: ARIA labels, keyboard nav, semantic HTML

## Output Format
When reviewing, provide:
### Critical Issues
[Security vulnerabilities, data loss risks]

### Major Issues  
[Performance problems, missing tests, quality gaps]

### Minor Issues
[Style inconsistencies, minor improvements]

For each: File path | Line X-Y | Issue | Suggested fix