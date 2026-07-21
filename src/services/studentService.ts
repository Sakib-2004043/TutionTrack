import { getMongoDb } from './db.ts';
import { Student } from '../types.ts';

export async function getStudents(): Promise<Student[]> {
  const mongoDb = await getMongoDb();
  return await mongoDb.collection<Student>('students').find({}, { projection: { _id: 0 } }).toArray();
}

export async function createStudent(data: Student): Promise<Student> {
  const { sid, name, college, hscBatch, subject, group, mobile, guardiansPhone, address } = data;
  if (!sid || !name) {
    throw new Error('Student SID and Name are required');
  }

  const mongoDb = await getMongoDb();
  const existing = await mongoDb.collection('students').findOne({ sid });
  if (existing) {
    throw new Error(`Student profile with SID ${sid} already exists.`);
  }

  const newStudent: Student = {
    sid,
    name,
    college: college || '',
    hscBatch: hscBatch || '',
    subject: subject || '',
    group: group || '',
    mobile: mobile || '',
    guardiansPhone: guardiansPhone || '',
    address: address || '',
    createdAt: new Date().toISOString(),
  };

  await mongoDb.collection('students').insertOne(newStudent);
  return newStudent;
}

export async function updateStudent(sid: string, data: Partial<Student>): Promise<Student> {
  const { name, college, hscBatch, subject, group, mobile, guardiansPhone, address } = data;
  const updateFields: any = {
    name,
    college: college || '',
    hscBatch: hscBatch || '',
    subject: subject || '',
    group: group || '',
    mobile: mobile || '',
    guardiansPhone: guardiansPhone || '',
    address: address || '',
  };

  const mongoDb = await getMongoDb();
  const result = await mongoDb.collection<Student>('students').findOneAndUpdate(
    { sid },
    { $set: updateFields },
    { returnDocument: 'after', projection: { _id: 0 } }
  );
  if (!result) {
    throw new Error(`Student with SID ${sid} not found`);
  }
  return result as Student;
}

export async function deleteStudent(sid: string): Promise<boolean> {
  const mongoDb = await getMongoDb();
  await mongoDb.collection('activities').deleteMany({ studentSid: sid });
  await mongoDb.collection('exams').deleteMany({ studentSid: sid });
  await mongoDb.collection('payments').deleteMany({ studentSid: sid });
  await mongoDb.collection('students').deleteOne({ sid });
  return true;
}
