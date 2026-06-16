import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  Request,
  ParseIntPipe,
  DefaultValuePipe,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { PetsService } from './pets.service';
import { CreatePetDto } from './dto/create-pet.dto';
import { UpdatePetDto } from './dto/update-pet.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

const imageUploadInterceptor = FileInterceptor('image', {
  storage: memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
});

@Controller('pets')
export class PetsController {
  constructor(private petsService: PetsService) {}

  // ─── Public: Get paginated pets ──────────────────────────────────────────────
  @Get()
  findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Query('type') type?: string,
    @Query('search') search?: string,
  ) {
    return this.petsService.findAll({ page, limit, type, search });
  }

  // ─── Public: Get single pet ──────────────────────────────────────────────────
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.petsService.findOne(id);
  }

  // ─── Authenticated: Create pet ───────────────────────────────────────────────
  @Post()
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(imageUploadInterceptor)
  create(
    @Body() dto: CreatePetDto,
    @UploadedFile() file: Express.Multer.File,
    @Request() req: any,
  ) {
    return this.petsService.create(dto, file, req.user.userId);
  }

  // ─── Admin only: Update pet ──────────────────────────────────────────────────
  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @UseInterceptors(imageUploadInterceptor)
  update(
    @Param('id') id: string,
    @Body() dto: UpdatePetDto,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return this.petsService.update(id, dto, file);
  }

  // ─── Admin only: Delete pet ──────────────────────────────────────────────────
  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @HttpCode(HttpStatus.OK)
  remove(@Param('id') id: string) {
    return this.petsService.remove(id);
  }
}
