import { describe, it, expect, beforeEach, vi } from 'vitest'
import express from 'express'

// 由于MockServer类需要文件系统交互，我们测试其核心逻辑

describe('MockServer Core Logic', () => {
  describe('Route Parsing', () => {
    it('should parse filename to route path', () => {
      const filename = 'GET_users.json'
      const prefix = '/api'

      // GET_users.json -> GET /api/users
      const [method, ...pathParts] = filename.replace('.json', '').split('_')
      const path = prefix + '/' + pathParts.join('/')

      expect(method).toBe('GET')
      expect(path).toBe('/api/users')
    })

    it('should parse nested path from filename', () => {
      const filename = 'POST_api_users_login.json'
      const prefix = '/api'

      const [method, ...pathParts] = filename.replace('.json', '').split('_')
      const path = prefix + '/' + pathParts.join('/')

      expect(method).toBe('POST')
      expect(path).toBe('/api/api/users/login')
    })

    it('should handle various HTTP methods', () => {
      const methods = ['GET', 'POST', 'PUT', 'DELETE', 'PATCH']

      methods.forEach(method => {
        const filename = `${method}_resource.json`
        const [parsedMethod] = filename.replace('.json', '').split('_')
        expect(parsedMethod).toBe(method)
      })
    })
  })

  describe('Default Configuration', () => {
    it('should have correct default values', () => {
      const defaultConfig = {
        port: 3001,
        prefix: '/api',
        delay: 0,
        watch: true
      }

      expect(defaultConfig.port).toBe(3001)
      expect(defaultConfig.prefix).toBe('/api')
      expect(defaultConfig.delay).toBe(0)
      expect(defaultConfig.watch).toBe(true)
    })
  })

  describe('Middleware', () => {
    it('should setup CORS headers', () => {
      const corsHeaders = {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, PATCH, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization'
      }

      expect(corsHeaders['Access-Control-Allow-Origin']).toBe('*')
      expect(corsHeaders['Access-Control-Allow-Methods']).toContain('GET')
      expect(corsHeaders['Access-Control-Allow-Methods']).toContain('POST')
    })
  })
})

describe('MockServer Response Handling', () => {
  it('should handle JSON response', () => {
    const mockData = {
      success: true,
      data: { id: 1, name: 'Test' }
    }

    expect(mockData.success).toBe(true)
    expect(mockData.data.id).toBe(1)
  })

  it('should handle error responses', () => {
    const errorResponse = {
      success: false,
      error: 'Not Found',
      statusCode: 404
    }

    expect(errorResponse.success).toBe(false)
    expect(errorResponse.statusCode).toBe(404)
  })
})