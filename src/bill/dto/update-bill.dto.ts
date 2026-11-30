import { PartialType } from '@nestjs/mapped-types';
import { BillCreateDto } from './create-bill.dto';

export class BillUpdateDto extends PartialType(BillCreateDto) {}