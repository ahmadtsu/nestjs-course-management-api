import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { EnrollmentsService } from './enrollments.service.js';
import { CreateEnrollmentDto } from './dto/create-enrollment.dto.js';
import { UpdateEnrollmentDto } from './dto/update-enrollment.dto.js';
import { Permissions } from '../auth/decorators/permissions.decorator.js';
import {
  CurrentUser,
  type JwtPayload,
} from '../auth/decorators/current-user.decorator.js';

@Controller('enrollments')
export class EnrollmentsController {
  constructor(private readonly enrollmentsService: EnrollmentsService) {}

  @Post()
  @Permissions('enrollment:create')
  create(
    @Body() createEnrollmentDto: CreateEnrollmentDto,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.enrollmentsService.create(createEnrollmentDto, user);
  }

  @Get()
  @Permissions('enrollment:list')
  findAll() {
    return this.enrollmentsService.findAll();
  }

  @Get(':id')
  @Permissions('enrollment:read')
  findOne(@Param('id') id: string, @CurrentUser() user: JwtPayload) {
    return this.enrollmentsService.findOne(+id, user);
  }

  @Patch(':id')
  @Permissions('enrollment:update')
  update(
    @Param('id') id: string,
    @Body() updateEnrollmentDto: UpdateEnrollmentDto,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.enrollmentsService.update(+id, updateEnrollmentDto, user);
  }

  @Delete(':id')
  @Permissions('enrollment:delete')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id') id: string) {
    return this.enrollmentsService.remove(+id);
  }
}
