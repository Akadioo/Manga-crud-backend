import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';

import { CreateMailDto } from './dto/create-mail.dto';
import { UpdateMailDto } from './dto/update-mail.dto';
import { ResendService } from './mail.service';

@Controller('mail')
export class MailController {
  constructor(private readonly mailService: ResendService) {}
}
