import express, { Request, Response } from 'express'
import chokidar from 'chokidar'
import chalk from 'chalk'
import { glob } from 'glob'
import { readFileSync, existsSync } from 'fs'
import { join, basename } from 'path'

interface MockRoute {
  method: string
  path: string
  handler: (req: Request, res: Response) => void
  file: string
}

interface MockConfig {
  port: number
  prefix: string
  delay: number
  watch: boolean
}

const defaultConfig: MockConfig = {
  port: 3001,
  prefix: '/api',
  delay: 0,
  watch: true
}

export class MockServer {
  private app = express()
  private routes: MockRoute[] = []
  private config: MockConfig
  private mockDir: string

  constructor(mockDir: string, config: Partial<MockConfig> = {}) {
    this.mockDir = mockDir
    this.config = { ...defaultConfig, ...config }
    this.setupMiddleware()
  }

  private setupMiddleware() {
    this.app.use(express.json())
    this.app.use(express.urlencoded({ extended: true }))

    // CORS
    this.app.use((req, res, next) => {
      res.header('Access-Control-Allow-Origin', '*')
      res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, PATCH, OPTIONS')
      res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization')
      if (req.method === 'OPTIONS') {
        return res.sendStatus(200)
      }
      next()
    })

    // Delay middleware
    if (this.config.delay > 0) {
      this.app.use((req, res, next) => {
        setTimeout(next, this.config.delay)
      })
    }

    // Logging
    this.app.use((req, res, next) => {
      const timestamp = new Date().toISOString()
      console.log(chalk.gray(`[${timestamp}]`), chalk.blue(req.method), req.path)
      next()
    })
  }

  async loadRoutes() {
    this.routes = []
    const files = await glob(join(this.mockDir, '**/*.{js,ts,json}'))

    for (const file of files) {
      try {
        const route = await this.parseMockFile(file)
        if (route) {
          this.routes.push(route)
        }
      } catch (error) {
        console.error(chalk.red(`Error loading ${file}:`), error)
      }
    }

    this.registerRoutes()
  }

  private async parseMockFile(file: string): Promise<MockRoute | MockRoute[] | null> {
    const ext = file.split('.').pop()

    if (ext === 'json') {
      return this.parseJsonFile(file)
    }

    if (ext === 'js' || ext === 'ts') {
      return this.parseJsFile(file)
    }

    return null
  }

  private parseJsonFile(file: string): MockRoute {
    const content = JSON.parse(readFileSync(file, 'utf-8'))
    const filename = basename(file, '.json')

    // 从文件名解析路径和方法
    // 例如: GET_users.json -> GET /users
    const [method, ...pathParts] = filename.split('_')
    const path = this.config.prefix + '/' + pathParts.join('/')

    return {
      method: method.toUpperCase(),
      path,
      handler: (req, res) => res.json(content),
      file
    }
  }

  private async parseJsFile(file: string): Promise<MockRoute | MockRoute[] | null> {
    const module = await import(file)

    if (typeof module.default === 'function') {
      const filename = basename(file, file.endsWith('.ts') ? '.ts' : '.js')
      const [method, ...pathParts] = filename.split('_')
      const path = this.config.prefix + '/' + pathParts.join('/')

      return {
        method: method.toUpperCase(),
        path,
        handler: module.default,
        file
      }
    }

    return null
  }

  private registerRoutes() {
    // Clear existing routes
    this.app._router?.stack?.forEach((layer: any, index: number) => {
      if (layer.route) {
        this.app._router.stack.splice(index, 1)
      }
    })

    // Register new routes
    for (const route of this.routes) {
      const method = route.method.toLowerCase() as keyof express.Application
      if (typeof this.app[method] === 'function') {
        (this.app as any)[method](route.path, route.handler)
        console.log(chalk.green(`  ${route.method.padEnd(6)}`), route.path)
      }
    }
  }

  watch() {
    if (!this.config.watch) return

    const watcher = chokidar.watch(this.mockDir)
    watcher.on('change', async (file) => {
      console.log(chalk.yellow('\nFile changed:'), file)
      await this.loadRoutes()
      console.log(chalk.green('Routes reloaded\n'))
    })
  }

  start() {
    return new Promise<void>((resolve) => {
      this.app.listen(this.config.port, () => {
        console.log(chalk.green.bold('\n🚀 Mock Server Started'))
        console.log(chalk.gray('─'.repeat(40)))
        console.log(chalk.blue('  Port:'), this.config.port)
        console.log(chalk.blue('  Prefix:'), this.config.prefix)
        console.log(chalk.blue('  Mock Dir:'), this.mockDir)
        console.log(chalk.gray('─'.repeat(40)))
        console.log(chalk.white('\nRegistered Routes:'))
        resolve()
      })
    })
  }
}

// CLI入口
import { Command } from 'commander'

const program = new Command()

program
  .name('api-mock')
  .description('Lightweight API mock server')
  .version('0.1.0')
  .argument('[dir]', 'Mock files directory', 'mocks')
  .option('-p, --port <number>', 'Server port', '3001')
  .option('--prefix <string>', 'API prefix', '/api')
  .option('-d, --delay <number>', 'Response delay (ms)', '0')
  .option('--no-watch', 'Disable file watching')
  .action(async (dir, options) => {
    const server = new MockServer(dir, {
      port: parseInt(options.port),
      prefix: options.prefix,
      delay: parseInt(options.delay),
      watch: options.watch
    })

    await server.loadRoutes()

    if (options.watch) {
      server.watch()
    }

    await server.start()
  })

program.parse()