import { Inject, Injectable } from "@nestjs/common";
import { Test } from "@nestjs/testing";

interface ExampleRepositoryInterface {
  findAll(): string[];
  findById(id: number): string | null;
}

abstract class ExampleRepositoryAbstractClass {
  abstract findAll(): string[];
  abstract findById(id: number): string | null;
}

@Injectable()
class ExampleService {
  constructor(
    @Inject("ExampleRepositoryInterface")
    private readonly repositoryInterface: ExampleRepositoryInterface,
    private readonly repositoryClass: ExampleRepositoryAbstractClass
  ) {}

  getAllExamplesFromClass(): string[] {
    const response = this.repositoryInterface.findAll();
    console.log(response);
    return this.repositoryClass.findAll();
  }

  getExampleByIdFromClass(id: number): string | null {
    return this.repositoryClass.findById(id);
  }
}

const mockRepositoryInterface: jest.Mocked<
  Pick<ExampleRepositoryInterface, "findAll">
> = {
  findAll: jest.fn(),
};

const mockRepositoryClass: jest.Mocked<ExampleRepositoryAbstractClass> = {
  findAll: jest.fn(),
  findById: jest.fn(),
};

describe("ExampleService", () => {
  let service: ExampleService;

  beforeAll(async () => {
    const module = await Test.createTestingModule({
      providers: [
        ExampleService,
        {
          provide: "ExampleRepositoryInterface",
          useValue: mockRepositoryInterface,
        },
        {
          provide: ExampleRepositoryAbstractClass,
          useValue: mockRepositoryClass,
        },
      ],
    }).compile();

    service = module.get<ExampleService>(ExampleService);
  });

  it("should return all examples from the repository class", () => {
    const examples = ["example1", "example2", "example3"];
    mockRepositoryInterface.findAll.mockReturnValue(examples);
    mockRepositoryClass.findAll.mockReturnValue(examples);

    const result = service.getAllExamplesFromClass();
    expect(result).toEqual(examples);
    expect(mockRepositoryClass.findAll).toHaveBeenCalled();
  });
});
