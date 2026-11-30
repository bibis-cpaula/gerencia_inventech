// Roda antes de cada arquivo de teste (configurado em vite.config.js)
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

// Desmonta o que cada teste renderizou, para um teste não interferir no outro
afterEach(cleanup)
