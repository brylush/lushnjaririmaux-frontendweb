import type { PipeTransform } from '@nestjs/common';
import { BadRequestException, Injectable } from '@nestjs/common';

// :id mag een getal zijn of 'me' (= de aangemelde gebruiker)
@Injectable()
export class ParseUserIdPipe implements PipeTransform {
  transform(value: string): number | 'me' {
    if (value === 'me') {
      return 'me';
    }

    const parsedId = Number(value);
    if (isNaN(parsedId)) {
      throw new BadRequestException('User ID must be a number or "me"');
    }

    return parsedId;
  }
}
