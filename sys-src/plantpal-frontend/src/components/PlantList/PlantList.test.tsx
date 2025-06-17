import { describe, expect, test } from 'vitest'
import { PlantList } from './PlantList'
import type { PlantsList } from './PlantList'
import dummyData from '../../assets/dummyData/PlantsList.json'
import { render, screen } from '@testing-library/react'

const mockPlantList: PlantsList = dummyData

describe('PlantList Btns', () => {
  test('simuliert die Antwort der API', () => {
    render(<PlantList plantList={mockPlantList} setSelectedPlantId={() => {}} />)

    expect(screen.getByText('Tomate')).toBeTruthy()
    expect(screen.getByText('Erdbeere')).toBeTruthy()
  })

  test('Btn Farbe checken', () => {
    render(<PlantList plantList={mockPlantList} setSelectedPlantId={() => {}} />)

    const tomate = screen.getByText('Tomate')
    const erdbeere = screen.getByText('Erdbeere')

    //...klar kann des nicht klappen. (Ohne .closest)
    //https://developer.mozilla.org/en-US/docs/Web/API/Element/closest
    // die Klasse für die Farbe liegt ja ausserhalb auf dem div. 
    expect(tomate.closest('div')?.className).toContain('bg-green')
    expect(erdbeere.closest('div')?.className).toContain('bg-red')
  })
})
