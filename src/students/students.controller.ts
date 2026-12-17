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
import { StudentsService } from './students.service.js';
import { CreateStudentDto } from './dto/create-student.dto.js';
import { UpdateStudentDto } from './dto/update-student.dto.js';
import { Permissions } from '../auth/decorators/permissions.decorator.js';
import {
  CurrentUser,
  type JwtPayload,
} from '../auth/decorators/current-user.decorator.js';

@Controller('students')
export class StudentsController {
  constructor(private readonly studentsService: StudentsService) {}

  @Post()
  @Permissions('student:create')
  create(@Body() createStudentDto: CreateStudentDto) {
    return this.studentsService.create(createStudentDto);
  }

  @Get()
  @Permissions('student:list')
  findAll() {
    return this.studentsService.findAll();
  }

  @Get(':id')
  @Permissions('student:read')
  findOne(@Param('id') id: string, @CurrentUser() user: JwtPayload) {
    return this.studentsService.findOne(+id, user);
  }

  @Get(':id/enrollments')
  @Permissions('enrollment:read')
  findEnrollments(@Param('id') id: string, @CurrentUser() user: JwtPayload) {
    return this.studentsService.findEnrollments(+id, user);
  }

  @Patch(':id')
  @Permissions('student:update')
  update(
    @Param('id') id: string,
    @Body() updateStudentDto: UpdateStudentDto,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.studentsService.update(+id, updateStudentDto, user);
  }

  @Delete(':id')
  @Permissions('student:delete')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id') id: string) {
    return this.studentsService.remove(+id);
  }
}
